from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class RegisterRequest(BaseModel):
    full_name: str = Field(alias="fullName", min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    club_name: str | None = Field(default="", alias="clubName", max_length=140)
    role: str | None = Field(default=None)

    model_config = ConfigDict(populate_by_name=True)


class UserResponse(BaseModel):
    id: str
    fullName: str
    email: EmailStr
    role: str
    clubName: str = ""
    createdAt: datetime | None = None


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse
