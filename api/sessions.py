# api/sessions.py  -  in memory for today: one process only, and a restart signs everyone out.
import asyncio
import secrets
import time
from dataclasses import dataclass, field

MAX_AGE = 8 * 3600  # absolute lifetime of a sign-in, in seconds


@dataclass
class Session:
    user: dict
    tokens: dict
    csrf: str = field(default_factory=lambda: secrets.token_urlsafe(32))
    created: float = field(default_factory=time.time)
    lock: asyncio.Lock = field(default_factory=asyncio.Lock)  # one token refresh at a time


_store: dict[str, Session] = {}


def create(user: dict, tokens: dict) -> tuple[str, Session]:
    sid = secrets.token_urlsafe(32)  # random and meaningless: all the data stays on the server
    _store[sid] = session = Session(user, tokens)
    return sid, session


def get(sid: str | None) -> Session | None:
    session = _store.get(sid or "")
    if session and time.time() - session.created > MAX_AGE:
        delete(sid)
        return None
    return session


def delete(sid: str | None) -> None:
    _store.pop(sid or "", None)