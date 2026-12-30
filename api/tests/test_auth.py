# api/tests/test_auth.py
from unittest.mock import AsyncMock

import pytest

import auth
import main

TXN = "/api/v1/transactions/txn-006"  # a pending row
NEW = {"counterparty": "Acme", "amountMinor": 100, "currency": "INR", "bookedAt": "2026-01-01"}

WRITES = [
    pytest.param("POST", "/api/v1/transactions", NEW, 201, id="create"),
    pytest.param("PATCH", TXN, {"note": "checked"}, 200, id="note"),
    pytest.param("POST", f"{TXN}/reconcile", None, 200, id="reconcile"),
]
IDEMPOTENCY = {"Idempotency-Key": "test-key"}


@pytest.mark.parametrize(("method", "url", "body", "_status"), WRITES)
def test_anonymous_cannot_write(anonymous, method, url, body, _status):
    assert anonymous.request(method, url, json=body, headers=IDEMPOTENCY).status_code == 401


@pytest.mark.parametrize("url", ["/api/v1/transactions", "/auth/me"])
def test_anonymous_cannot_read(anonymous, url):
    assert anonymous.get(url).status_code == 401


def test_anonymous_cannot_open_the_event_stream(anonymous, monkeypatch):
    class Refuse(set):  # an unprotected stream would wait forever, so fail it as soon as it starts
        def add(self, _queue):
            raise RuntimeError("stream opened without a session")

    monkeypatch.setattr(main, "subscribers", Refuse())
    assert anonymous.get("/api/v1/events").status_code == 401


@pytest.mark.parametrize(("method", "url", "body", "_status"), WRITES)
def test_write_without_csrf_token_is_rejected(sign_in, method, url, body, _status):
    client, _ = sign_in("analyst")  # the cookie is attached, as it would be for a forged form
    assert client.request(method, url, json=body, headers=IDEMPOTENCY).status_code == 403


def test_write_from_another_origin_is_rejected(sign_in):
    client, csrf = sign_in("analyst")
    headers = csrf | {"Origin": "https://evil.example"}
    assert client.post(f"{TXN}/reconcile", headers=headers).status_code == 403


@pytest.mark.parametrize(("method", "url", "body", "_status"), WRITES)
def test_viewer_cannot_write(sign_in, method, url, body, _status):
    client, csrf = sign_in("viewer")
    response = client.request(method, url, json=body, headers=csrf | IDEMPOTENCY)
    assert response.status_code == 403


@pytest.mark.parametrize(("method", "url", "body", "status"), WRITES)
def test_analyst_can_write(sign_in, method, url, body, status):
    client, csrf = sign_in("analyst")
    response = client.request(method, url, json=body, headers=csrf | IDEMPOTENCY)
    assert response.status_code == status


def test_viewer_can_read(sign_in):
    client, _ = sign_in("viewer")
    assert client.get("/api/v1/transactions").status_code == 200
    assert client.get("/auth/me").json() == {"name": "Test", "email": "t@example.com", "roles": ["viewer"]}


def test_failed_token_refresh_ends_the_session(sign_in, monkeypatch):
    monkeypatch.setattr(auth.oauth.idp, "fetch_access_token", AsyncMock(side_effect=RuntimeError))
    client, _ = sign_in("analyst", expires_at=0, refresh_token="old")
    assert client.get("/auth/me").status_code == 401


def test_logout_kills_the_session(sign_in, monkeypatch):
    metadata = AsyncMock(return_value={"end_session_endpoint": "https://idp.example/logout"})
    monkeypatch.setattr(auth.oauth.idp, "load_server_metadata", metadata)
    client, csrf = sign_in("analyst")
    sid = client.cookies["sid"]
    response = client.post("/auth/logout", headers=csrf)
    assert response.json()["logoutUrl"].startswith("https://idp.example/logout?")
    client.cookies.set("sid", sid)  # replay the old cookie
    assert client.get("/auth/me").status_code == 401


def test_dev_endpoint_is_absent_unless_enabled(anonymous):
    assert anonymous.post("/dev/simulate").status_code == 404


@pytest.mark.parametrize("target", [
    "https://evil.example", "//evil.example", "/\\evil.example", "/\t/evil.example", "evil", "", None,
])
def test_login_redirect_cannot_leave_the_site(target):
    assert auth.safe_next(target) == "/"


def test_login_redirect_keeps_a_local_path():
    assert auth.safe_next("/transactions?status=pending") == "/transactions?status=pending"
