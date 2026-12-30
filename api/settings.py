# api/settings.py
import os
from dataclasses import dataclass


def flag(name: str, default: str) -> bool:
    return os.getenv(name, default).lower() == "true"


@dataclass(frozen=True)
class Settings:
    # The address the BROWSER uses. Never build redirect URLs from the Host header behind a proxy.
    public_url: str = os.getenv("PUBLIC_URL", "http://localhost:5173")
    issuer: str = os.getenv("OIDC_ISSUER", "http://localhost:8080/realms/ledgerlens")
    client_id: str = os.getenv("OIDC_CLIENT_ID", "ledgerlens-bff")
    client_secret: str = os.getenv("OIDC_CLIENT_SECRET", "")
    # Signs the short-lived cookie that holds state, nonce and the PKCE verifier during sign-in.
    session_secret: str = os.getenv("SESSION_SECRET", "")
    cookie_secure: bool = flag("COOKIE_SECURE", "true")
    dev_tools: bool = flag("DEV_TOOLS", "false")


settings = Settings()