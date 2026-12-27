
import hashlib
import json

import pytest
from fastapi.testclient import TestClient

from app import main
from app.api import realtime
from app.core.config import settings


@pytest.fixture
def client(monkeypatch):
    monkeypatch.setattr(
        settings,
        "secret_key",
        "test-secret-key-with-enough-length",
    )

    with TestClient(main.app) as test_client:
        yield test_client


def register(client, email="person@example.com"):
    response = client.post(
        "/auth/register",
        json={
            "name": "Case Owner",
            "email": email,
            "password": "password123",
        },
    )
    assert response.status_code == 201, response.text
    return response.json()["user"]


def csrf_headers(client):
    return {
        "X-CSRF-Token": client.cookies["scamtrace_csrf"]
    }


def test_login_route_is_registered_once():
    login_routes = [
        route
        for route in main.app.routes
        if getattr(route, "path", None) == "/auth/login"
        and "POST" in getattr(route, "methods", set())
    ]
    assert len(login_routes) == 1


def test_register_login_and_private_case_features(client):
    user = register(client)

    case_response = client.post(
        "/cases",
        headers=csrf_headers(client),
        json={
            "title": "Suspicious wallet message",
            "category": "Phishing",
            "date": "2026-12-20",
            "time": "13:15",
            "description": "A message asked for a one-time code.",
            "platform": "SMS",
        },
    )

    assert case_response.status_code == 201, case_response.text

    case = case_response.json()
    assert case["title"] == "Suspicious wallet message"
    assert case["owner_id"] == user["id"]

    timeline_response = client.post(
        f"/cases/{case['id']}/timeline",
        headers=csrf_headers(client),
        json={
            "title": "Message received",
            "date": "2026-12-20",
            "approx": True,
        },
    )

    assert timeline_response.status_code == 201
    assert timeline_response.json()["approx"] is True

    evidence_response = client.post(
        f"/cases/{case['id']}/evidence",
        headers=csrf_headers(client),
        data={
            "category": "Screenshot",
            "description": "Original message",
            "sha256_hashes": hashlib.sha256(
                b"urgent verify your account"
            ).hexdigest(),
        },
        files=[
            (
                "files",
                (
                    "message.txt",
                    b"urgent verify your account",
                    "text/plain",
                ),
            )
        ],
    )

    assert evidence_response.status_code == 201, evidence_response.text

    evidence = evidence_response.json()[0]

    assert evidence["file"]["name"] == "message.txt"
    assert len(evidence["digest"]) == 64
    assert evidence["digest"] == hashlib.sha256(
        b"urgent verify your account"
    ).hexdigest()

    integrity = client.get(
        f"/evidence/{evidence['id']}/integrity"
    )

    assert integrity.status_code == 200
    assert integrity.json()["matched"] is True

    download = client.get(
        f"/evidence/{evidence['id']}/download"
    )

    assert download.content == b"urgent verify your account"

    update = client.patch(
        f"/cases/{case['id']}",
        headers=csrf_headers(client),
        json={
            "status": "Under Review",
            "notes": "Contacted the payment provider.",
        },
    )

    assert update.status_code == 200
    assert update.json()["status"] == "Under Review"
    assert update.json()["notes"] == "Contacted the payment provider."

    audit = client.get(f"/cases/{case['id']}/audit")

    assert audit.status_code == 200
    assert [item["event"] for item in audit.json()][0] == "Case created"
    assert all(len(item["hash"]) == 64 for item in audit.json())
    assert audit.json()[0]["prev"] == "Genesis"

    assert all(
        current["prev"] == previous["hash"]
        for previous, current in zip(
            audit.json(),
            audit.json()[1:],
        )
    )

    client.cookies.clear()

    login = client.post(
        "/auth/login",
        json={
            "email": user["email"],
            "password": "password123",
        },
    )

    assert login.status_code == 200, login.text
    assert login.json()["user"]["id"] == user["id"]


def test_evidence_upload_rejects_a_mismatched_browser_digest(client):
    register(client)

    case = client.post(
        "/cases",
        headers=csrf_headers(client),
        json={
            "title": "Hash test",
            "category": "Phishing",
            "description": "Digest validation",
        },
    ).json()

    response = client.post(
        f"/cases/{case['id']}/evidence",
        headers=csrf_headers(client),
        data={
            "sha256_hashes": "0" * 64,
        },
        files=[
            (
                "files",
                ("message.txt", b"original bytes", "text/plain"),
            )
        ],
    )

    assert response.status_code == 422
    assert response.json()["detail"] == (
        "The SHA-256 digest for file 1 does not match its content"
    )

    assert client.get(
        f"/cases/{case['id']}/evidence"
    ).json() == []


def test_batch_evidence_upload_verifies_each_browser_digest(client):
    register(client)

    case = client.post(
        "/cases",
        headers=csrf_headers(client),
        json={
            "title": "Batch hash test",
            "category": "Phishing",
            "description": "Multiple files",
        },
    ).json()

    files = [
        ("files", ("first.txt", b"first file", "text/plain")),
        ("files", ("second.txt", b"second file", "text/plain")),
    ]

    form = {
        "sha256_hashes": [
            hashlib.sha256(b"first file").hexdigest(),
            hashlib.sha256(b"second file").hexdigest(),
        ]
    }

    response = client.post(
        f"/cases/{case['id']}/evidence",
        headers=csrf_headers(client),
        data=form,
        files=files,
    )

    assert response.status_code == 201, response.text

    assert [
        record["sha256_hash"]
        for record in response.json()
    ] == [
        hashlib.sha256(b"first file").hexdigest(),
        hashlib.sha256(b"second file").hexdigest(),
    ]


def test_cases_and_evidence_are_scoped_to_the_signed_in_account(client):
    owner = register(client, "owner@example.com")

    case = client.post(
        "/cases",
        headers=csrf_headers(client),
        json={
            "title": "Private case",
            "category": "Phishing",
            "description": "Private details",
        },
    ).json()

    second_client = TestClient(main.app)

    try:
        other = register(
            second_client,
            "other@example.com",
        )

        assert other["id"] != owner["id"]

        assert second_client.get(
            f"/cases/{case['id']}"
        ).status_code == 404

        assert second_client.get("/cases").json() == []

    finally:
        second_client.close()


def test_mutating_cookie_requests_require_csrf(client):
    register(client)

    response = client.post(
        "/cases",
        json={
            "title": "Case",
            "category": "Phishing",
            "description": "Details",
        },
    )

    assert response.status_code == 403


def test_live_updates_require_auth_and_return_the_saved_update(client):
    unauthorized = client.post(
        "/api/realtime/updates",
        json={"body": "Test update"},
    )

    assert unauthorized.status_code == 401

    register(client)

    missing_csrf = client.post(
        "/api/realtime/updates",
        json={"body": "Test update"},
    )

    assert missing_csrf.status_code == 403

    response = client.post(
        "/api/realtime/updates",
        headers=csrf_headers(client),
        json={"body": "Test update"},
    )

    assert response.status_code == 201
    assert response.json()["body"] == "Test update"
    assert response.json()["id"]
    assert response.json()["created_at"]
    assert response.json()["txid"] is None


def test_live_query_seals_only_the_authenticated_users_rows(
    client,
    monkeypatch,
):
    user = register(client)

    monkeypatch.setattr(
        settings,
        "realtime_secret",
        "server-only-test-secret",
    )

    captured = {}

    class SealedResponse:
        def __enter__(self):
            return self

        def __exit__(self, *_args):
            return False

        def read(self):
            return b'{"capability":"sealed-test-query","expiresAt":123}'

    def fake_urlopen(request, timeout):
        captured["body"] = json.loads(request.data)
        captured["authorization"] = request.get_header("Authorization")
        captured["timeout"] = timeout
        return SealedResponse()

    monkeypatch.setattr(
        realtime.urllib.request,
        "urlopen",
        fake_urlopen,
    )

    response = client.post(
        "/api/realtime/sealed-query",
        headers=csrf_headers(client),
        json={},
    )

    assert response.status_code == 200

    assert response.json()["capability"] == "sealed-test-query"

    assert captured == {
        "body": {"userId": user["id"]},
        "authorization": "Bearer server-only-test-secret",
        "timeout": 5,
    }


def test_database_health_check_reports_connection(client):
    response = client.get("/health/database")

    assert response.status_code == 200

    assert response.json() == {
        "status": "connected",
        "database": "postgresql",
    }
