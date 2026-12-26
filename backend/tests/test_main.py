from types import SimpleNamespace

from fastapi.testclient import TestClient

from app import main
from app.api import auth


client = TestClient(main.app)


def test_login_route_is_registered_once():
    login_routes = [
        route
        for route in main.app.routes
        if getattr(route, "path", None) == "/auth/login"
        and "POST" in getattr(route, "methods", set())
    ]

    assert len(login_routes) == 1


def test_login_returns_access_and_refresh_tokens(monkeypatch):
    user = SimpleNamespace(id="user-1", email="person@example.com")
    session = SimpleNamespace(
        access_token="access-token",
        refresh_token="refresh-token",
        expires_in=3600,
    )
    monkeypatch.setattr(
        auth.supabase.auth,
        "sign_in_with_password",
        lambda credentials: SimpleNamespace(user=user, session=session),
    )

    response = client.post(
        "/auth/login",
        json={"email": "person@example.com", "password": "password123"},
    )

    assert response.status_code == 200
    assert response.json() == {
        "message": "Login successful",
        "user_id": "user-1",
        "access_token": "access-token",
        "refresh_token": "refresh-token",
        "token_type": "bearer",
        "expires_in": 3600,
        "user": {"id": "user-1", "email": "person@example.com"},
    }


def test_supabase_health_check_returns_unavailable_on_failure(monkeypatch):
    def fail_query(_table):
        raise RuntimeError("database unavailable")

    monkeypatch.setattr(main.supabase_admin, "table", fail_query)

    response = client.get("/health/supabase")

    assert response.status_code == 503
    assert response.json() == {
        "status": "error",
        "message": "Supabase connection check failed",
    }
