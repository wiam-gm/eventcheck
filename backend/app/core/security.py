import base64
import hashlib
import hmac
from datetime import UTC, datetime, timedelta
from typing import Any

import bcrypt
import jwt

from app.core.config import settings


def hash_password(plain_password: str) -> str:
    salt = bcrypt.gensalt(rounds=12)
    return bcrypt.hashpw(plain_password.encode("utf-8"), salt).decode("utf-8")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        return bcrypt.checkpw(plain_password.encode("utf-8"), hashed_password.encode("utf-8"))
    except (ValueError, TypeError):
        return False


def create_access_token(user_id: str, role: str) -> str:
    now = datetime.now(UTC)
    expire = now + timedelta(minutes=settings.JWT_EXPIRE_MINUTES)
    payload: dict[str, Any] = {
        "sub": user_id,
        "role": role,
        "iat": int(now.timestamp()),
        "exp": int(expire.timestamp()),
    }
    return jwt.encode(payload, settings.JWT_SECRET_KEY, algorithm=settings.JWT_ALGORITHM)


def decode_access_token(token: str) -> dict[str, Any] | None:
    try:
        return jwt.decode(
            token,
            settings.JWT_SECRET_KEY,
            algorithms=[settings.JWT_ALGORITHM],
        )
    except jwt.PyJWTError:
        return None


def _b64url_encode(raw: bytes) -> str:
    return base64.urlsafe_b64encode(raw).rstrip(b"=").decode("ascii")


def _b64url_decode(encoded: str) -> bytes:
    padding = "=" * (-len(encoded) % 4)
    return base64.urlsafe_b64decode(encoded + padding)


def _compute_qr_signature(payload: str) -> str:
    digest = hmac.new(
        settings.QR_HMAC_SECRET.encode("utf-8"),
        payload.encode("utf-8"),
        hashlib.sha256,
    ).digest()
    return _b64url_encode(digest[:18])


def sign_qr_token(ticket_id: str, event_id: str, user_id: str, code: str) -> str:
    """Create a cryptographically signed HMAC-SHA256 QR token: EC1.<b64payload>.<sig>."""
    payload = f"{ticket_id}.{event_id}.{user_id}.{code}"
    encoded_payload = _b64url_encode(payload.encode("utf-8"))
    signature = _compute_qr_signature(payload)
    return f"EC1.{encoded_payload}.{signature}"


def verify_qr_token(token: str) -> dict[str, str] | None:
    """Verify token structure and HMAC-SHA256 signature using constant-time comparison."""
    if not token or not isinstance(token, str):
        return None
    parts = token.strip().split(".")
    if len(parts) != 3 or parts[0] != "EC1":
        return None
    try:
        payload = _b64url_decode(parts[1]).decode("utf-8")
    except (ValueError, UnicodeDecodeError):
        return None

    expected_sig = _compute_qr_signature(payload)
    if not hmac.compare_digest(parts[2], expected_sig):
        return None

    fields = payload.split(".")
    if len(fields) != 4:
        return None
    return {
        "ticket_id": fields[0],
        "event_id": fields[1],
        "user_id": fields[2],
        "code": fields[3],
    }
