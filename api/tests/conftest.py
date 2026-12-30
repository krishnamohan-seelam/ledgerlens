# api/tests/conftest.py
import copy
import os

os.environ["DEV_TOOLS"] = "false"  # settings are read at import time, so set this first
os.environ["PUBLIC_URL"] = "http://localhost:5173"

import pytest
from fastapi.testclient import TestClient

import main
import sessions


@pytest.fixture(autouse=True)
def clean_state(monkeypatch):
    """Every test starts with the same rows, no sessions, and a ledger that is never 'busy'."""
    rows = copy.deepcopy(main.SAMPLE_TXNS)
    monkeypatch.setattr(main.random, "random", lambda: 1.0)
    yield
    main.SAMPLE_TXNS[:] = rows
    main.idempotent_results.clear()
    sessions._store.clear()


@pytest.fixture
def anonymous():
    return TestClient(main.app, raise_server_exceptions=False)


@pytest.fixture
def sign_in():
    """A signed-in client without Keycloak: create the server-side session directly."""

    def make(*roles: str, **tokens):
        user = {"sub": "u1", "name": "Test", "email": "t@example.com", "roles": list(roles)}
        sid, session = sessions.create(user, {"expires_at": 2**40, **tokens})
        client = TestClient(main.app)
        client.cookies.set("sid", sid)
        return client, {"X-CSRF-Token": session.csrf}

    return make
