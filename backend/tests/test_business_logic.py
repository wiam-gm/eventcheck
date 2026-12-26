"""Unit tests targeting pure EventCheck business logic (PDF §2.2.1)."""

from datetime import UTC, datetime, timedelta

from app.core.security import (
    create_access_token,
    decode_access_token,
    hash_password,
    sign_qr_token,
    verify_password,
    verify_qr_token,
)
from app.services.weather_service import is_within_next_7_days


def test_password_hashing_uses_bcrypt_and_verifies():
    hashed = hash_password("SuperSecret123!")
    assert hashed != "SuperSecret123!"
    assert hashed.startswith("$2")
    assert verify_password("SuperSecret123!", hashed) is True
    assert verify_password("WrongPassword!", hashed) is False


def test_jwt_encode_and_decode_roundtrip():
    token = create_access_token(user_id="usr-42", role="PARTICIPANT")
    decoded = decode_access_token(token)
    assert decoded is not None
    assert decoded["sub"] == "usr-42"
    assert decoded["role"] == "PARTICIPANT"
    assert decode_access_token(token + "tampered") is None


def test_qr_hmac_sign_and_verify_valid():
    token = sign_qr_token("tkt-1", "evt-9", "usr-7", "EC-ABCDEF")
    assert token.startswith("EC1.")
    parsed = verify_qr_token(token)
    assert parsed == {
        "ticket_id": "tkt-1",
        "event_id": "evt-9",
        "user_id": "usr-7",
        "code": "EC-ABCDEF",
    }


def test_qr_hmac_rejects_tampered_signature():
    token = sign_qr_token("tkt-1", "evt-9", "usr-7", "EC-ABCDEF")
    prefix, payload, sig = token.split(".")
    tampered_sig = ("A" if sig[0] != "A" else "B") + sig[1:]
    assert verify_qr_token(f"{prefix}.{payload}.{tampered_sig}") is None


def test_qr_hmac_rejects_malformed_tokens():
    assert verify_qr_token("") is None
    assert verify_qr_token("INVALID.TOKEN") is None
    assert verify_qr_token("EC1.not-base64!!!.sig") is None


def test_weather_7_day_eligibility_window():
    now = datetime.now(UTC)
    assert is_within_next_7_days(now + timedelta(days=2)) is True
    assert is_within_next_7_days(now + timedelta(days=7)) is True
    assert is_within_next_7_days(now + timedelta(days=10)) is False
    assert is_within_next_7_days(now - timedelta(days=1)) is False
