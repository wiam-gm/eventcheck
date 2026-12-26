"""End-to-end integration tests for critical EventCheck flows (PDF §2.2.2)."""

from datetime import UTC, datetime, timedelta

from app.core.security import hash_password
from app.models import Event, TicketCategory, User, UserRole


def _seed_actors(db_session):
    org = User(
        id="org-test",
        full_name="Club Organizer",
        email="org@test.dz",
        password_hash=hash_password("Pass12345!"),
        role=UserRole.ORGANIZER.value,
        club_name="Test Club",
    )
    user_a = User(
        id="user-a",
        full_name="Student A",
        email="a@test.dz",
        password_hash=hash_password("Pass12345!"),
        role=UserRole.PARTICIPANT.value,
    )
    user_b = User(
        id="user-b",
        full_name="Student B",
        email="b@test.dz",
        password_hash=hash_password("Pass12345!"),
        role=UserRole.PARTICIPANT.value,
    )
    event = Event(
        id="evt-test",
        organizer_id=org.id,
        title="Security & QR Summit",
        club_name="Test Club",
        category="Conference",
        description="End-to-end testing event for atomic quotas and QR scanning.",
        date=datetime.now(UTC) + timedelta(days=2),
        location="USTHB Main Hall",
        is_outdoor=True,
    )
    cat = TicketCategory(id="cat-1", event_id=event.id, name="Student", price=0, quota=1, sold=0)
    db_session.add_all([org, user_a, user_b, event, cat])
    db_session.commit()


def _login(client, email, password="Pass12345!"):
    res = client.post("/api/v1/auth/login", json={"email": email, "password": password})
    assert res.status_code == 200
    return res.json()["access_token"]


def test_health_endpoint(client):
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_atomic_reservation_uniqueness_and_quota(client, db_session):
    _seed_actors(db_session)
    token_a = _login(client, "a@test.dz")
    token_b = _login(client, "b@test.dz")

    # Student A reserves the only seat -> 201 Created
    r1 = client.post(
        "/api/v1/events/evt-test/reserve",
        json={"categoryId": "cat-1"},
        headers={"Authorization": f"Bearer {token_a}"},
    )
    assert r1.status_code == 201
    assert r1.json()["status"] == "VALIDE"

    # Student A tries to reserve a 2nd ticket for same event -> 409 Conflict
    r_dup = client.post(
        "/api/v1/events/evt-test/reserve",
        json={"categoryId": "cat-1"},
        headers={"Authorization": f"Bearer {token_a}"},
    )
    assert r_dup.status_code == 409

    # Student B tries to reserve sold-out category -> 409 Conflict (zero overbooking)
    r_sold_out = client.post(
        "/api/v1/events/evt-test/reserve",
        json={"categoryId": "cat-1"},
        headers={"Authorization": f"Bearer {token_b}"},
    )
    assert r_sold_out.status_code == 409


def test_qr_scan_state_machine_and_duplicate_alert(client, db_session):
    _seed_actors(db_session)
    token_a = _login(client, "a@test.dz")
    token_org = _login(client, "org@test.dz")

    # Reserve pass
    r_res = client.post(
        "/api/v1/events/evt-test/reserve",
        json={"categoryId": "cat-1"},
        headers={"Authorization": f"Bearer {token_a}"},
    )
    assert r_res.status_code == 201
    qr_token = r_res.json()["qrToken"]

    # Participant cannot call organizer scan endpoint -> 403 Forbidden
    r_forbid = client.post(
        "/api/v1/tickets/scan",
        json={"qrToken": qr_token},
        headers={"Authorization": f"Bearer {token_a}"},
    )
    assert r_forbid.status_code == 403

    # First valid scan: VALIDE -> UTILISE
    s1 = client.post(
        "/api/v1/tickets/scan",
        json={"qrToken": qr_token},
        headers={"Authorization": f"Bearer {token_org}"},
    )
    assert s1.status_code == 200
    assert s1.json()["result"] == "SUCCESS"
    assert s1.json()["ticket"]["status"] == "UTILISE"

    # Second scan: ALREADY_USED with "Déjà scanné à HH:MM"
    s2 = client.post(
        "/api/v1/tickets/scan",
        json={"qrToken": qr_token},
        headers={"Authorization": f"Bearer {token_org}"},
    )
    assert s2.status_code == 200
    assert s2.json()["result"] == "ALREADY_USED"
    assert "Déjà scanné à" in s2.json()["message"]

    # Tampered token: INVALID
    s_bad = client.post(
        "/api/v1/tickets/scan",
        json={"qrToken": "EC1.fake.signature"},
        headers={"Authorization": f"Bearer {token_org}"},
    )
    assert s_bad.status_code == 200
    assert s_bad.json()["result"] == "INVALID"


def test_ownership_protection_on_private_tickets(client, db_session):
    _seed_actors(db_session)
    token_a = _login(client, "a@test.dz")
    token_b = _login(client, "b@test.dz")

    ticket_id = client.post(
        "/api/v1/events/evt-test/reserve",
        json={"categoryId": "cat-1"},
        headers={"Authorization": f"Bearer {token_a}"},
    ).json()["id"]

    # User B cannot access User A's ticket -> 403 Forbidden
    r_b = client.get(
        f"/api/v1/tickets/{ticket_id}",
        headers={"Authorization": f"Bearer {token_b}"},
    )
    assert r_b.status_code == 403


def test_public_register_always_creates_participant_role(client):
    res = client.post(
        "/api/v1/auth/register",
        json={
            "fullName": "New Student",
            "email": "student@usthb.dz",
            "password": "StrongPassword2026!",
            "role": "ORGANIZER",  # Must be ignored by default security policy
        },
    )
    assert res.status_code == 201
    assert res.json()["user"]["role"] == "PARTICIPANT"
