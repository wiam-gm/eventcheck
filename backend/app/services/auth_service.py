from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import create_access_token, hash_password, verify_password
from app.models.user import User, UserRole
from app.schemas.auth import AuthResponse, LoginRequest, RegisterRequest, UserResponse


def serialize_user(user: User) -> UserResponse:
    return UserResponse(
        id=user.id,
        fullName=user.full_name,
        email=user.email,
        role=user.role,
        clubName=user.club_name,
        createdAt=user.created_at,
    )


def register_user(db: Session, payload: RegisterRequest) -> AuthResponse:
    email = payload.email.strip().lower()
    existing = db.scalar(select(User).where(User.email == email))
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email address already exists.",
        )

    role = UserRole.PARTICIPANT.value
    if (
        settings.ALLOW_ORGANIZER_SIGNUP
        and payload.role
        and payload.role.upper() == UserRole.ORGANIZER.value
    ):
        role = UserRole.ORGANIZER.value

    user = User(
        full_name=payload.full_name.strip(),
        email=email,
        password_hash=hash_password(payload.password),
        role=role,
        club_name=(payload.club_name or "").strip(),
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_access_token(user.id, user.role)
    return AuthResponse(access_token=token, user=serialize_user(user))


def authenticate_user(db: Session, payload: LoginRequest) -> AuthResponse:
    email = payload.email.strip().lower()
    user = db.scalar(select(User).where(User.email == email))
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email address or password.",
        )

    token = create_access_token(user.id, user.role)
    return AuthResponse(access_token=token, user=serialize_user(user))
