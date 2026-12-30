# api/auth.py
import secrets
import time
from typing import Annotated
from urllib.parse import urlencode, urlsplit

from authlib.integrations.starlette_client import OAuth, OAuthError  
from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import JSONResponse, RedirectResponse

import sessions
from settings import settings

SID = "sid"    # HttpOnly: JavaScript cannot read it
CSRF = "csrf"  # readable on purpose: the SPA copies it into a header
SAFE_METHODS = {"GET", "HEAD", "OPTIONS"}

oauth = OAuth()
oauth.register(
    "idp",
    server_metadata_url=f"{settings.issuer}/.well-known/openid-configuration",
    client_id=settings.client_id,
    client_secret=settings.client_secret,
    client_kwargs={"scope": "openid profile email", "code_challenge_method": "S256"},  # PKCE
)

router = APIRouter(prefix="/auth", tags=["auth"])


def safe_next(target: str | None) -> str:
    """Allow only a path on our own site. Anything else would be an open redirect."""
    if not target or not target.startswith("/") or target.startswith("//"):
        return "/"
    # Browsers treat "\" like "/" and silently drop tabs and newlines, so reject both.
    if "\\" in target or any(ord(c) < 32 for c in target):
        return "/"
    parts = urlsplit(target)
    return "/" if parts.scheme or parts.netloc else target


@router.get("/login")
async def login(request: Request, next: str = "/"):
    request.session["next"] = safe_next(next)
    # Makes state, nonce and the PKCE verifier, keeps them in request.session, answers 302.
    return await oauth.idp.authorize_redirect(request, f"{settings.public_url}/auth/callback")


@router.get("/callback")
async def callback(request: Request):
    try:
        # Checks state, sends code + verifier, validates the ID token (signature, iss, aud, exp, nonce).
        token = await oauth.idp.authorize_access_token(request)
    except OAuthError as error:
        raise HTTPException(400, detail=f"Sign-in failed: {error.error}")
    claims = token["userinfo"]  # the validated ID token claims
    user = {
        "sub": claims["sub"],
        "name": claims.get("name") or claims.get("preferred_username", ""),
        "email": claims.get("email", ""),
        "roles": claims.get("realm_access", {}).get("roles", []),  # Keycloak's claim
    }
    target = request.session.pop("next", "/")
    request.session.clear()
    sessions.delete(request.cookies.get(SID))  # never reuse an old session ID
    sid, session = sessions.create(user, dict(token))

    response = RedirectResponse(f"{settings.public_url}{target}", status_code=303)
    response.set_cookie(SID, sid, httponly=True, secure=settings.cookie_secure,
                        samesite="lax", path="/", max_age=sessions.MAX_AGE)
    response.set_cookie(CSRF, session.csrf, httponly=False, secure=settings.cookie_secure,
                        samesite="lax", path="/", max_age=sessions.MAX_AGE)
    return response


async def refresh_if_needed(sid: str, session: sessions.Session) -> None:
    def expiring() -> bool:
        return session.tokens.get("expires_at", 0) < time.time() + 30

    if not expiring():
        return
    async with session.lock:  # two parallel requests must not spend the same refresh token
        if not expiring():
            return
        try:
            new = await oauth.idp.fetch_access_token(
                grant_type="refresh_token", refresh_token=session.tokens["refresh_token"]
            )
        except Exception:  # revoked, expired, or no refresh token: sign in again
            sessions.delete(sid)
            raise HTTPException(401, detail="Session expired")
        session.tokens.update(new)  # providers may rotate the refresh token: keep the new one


def check_csrf(request: Request, session: sessions.Session) -> None:
    origin = request.headers.get("origin")
    if origin and origin != settings.public_url:
        raise HTTPException(403, detail="Cross-origin request refused")
    sent = request.headers.get("x-csrf-token", "")
    if not secrets.compare_digest(sent.encode(), session.csrf.encode()):
        raise HTTPException(403, detail="Missing or wrong CSRF token")


async def current_session(request: Request) -> sessions.Session:
    """The one gate: signed in, and (for writes) not forged."""
    sid = request.cookies.get(SID)
    session = sessions.get(sid)
    if not sid or not session:
        raise HTTPException(401, detail="Not signed in")
    if request.method not in SAFE_METHODS:
        check_csrf(request, session)
    await refresh_if_needed(sid, session)
    return session


CurrentSession = Annotated[sessions.Session, Depends(current_session)]


def require_role(role: str):
    def check(session: CurrentSession) -> None:
        if role not in session.user["roles"]:
            raise HTTPException(403, detail=f"Requires the {role} role")

    return Depends(check)


@router.get("/me")
def me(session: CurrentSession):
    return {key: session.user[key] for key in ("name", "email", "roles")}


@router.post("/logout")
async def logout(request: Request, session: CurrentSession):
    sessions.delete(request.cookies.get(SID))
    metadata = await oauth.idp.load_server_metadata()
    url = f"{settings.public_url}/"
    if end := metadata.get("end_session_endpoint"):  # also end the session at the IdP
        url = f"{end}?" + urlencode(
            {"id_token_hint": session.tokens.get("id_token", ""), "post_logout_redirect_uri": url}
        )
    response = JSONResponse({"logoutUrl": url})
    response.delete_cookie(SID)
    response.delete_cookie(CSRF)
    return response