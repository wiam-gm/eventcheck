from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator


class TicketCategoryInput(BaseModel):
    id: str | None = None
    name: str = Field(min_length=1, max_length=80)
    price: int = Field(ge=0, default=0)
    quota: int = Field(ge=1, le=50000)
    description: str = Field(default="", max_length=280)


class TicketCategoryResponse(BaseModel):
    id: str
    name: str
    price: int
    quota: int
    sold: int
    description: str = ""


class EventUpsertRequest(BaseModel):
    title: str = Field(min_length=3, max_length=180)
    clubName: str = Field(min_length=2, max_length=140)
    category: str = Field(min_length=2, max_length=60)
    description: str = Field(min_length=20, max_length=4000)
    date: datetime
    endDate: datetime | None = None
    location: str = Field(min_length=2, max_length=220)
    isOutdoor: bool = False
    latitude: float = Field(default=36.7118, ge=-90, le=90)
    longitude: float = Field(default=3.1828, ge=-180, le=180)
    coverImage: str = Field(default="", max_length=500)
    tags: list[str] = Field(default_factory=list)
    ticketCategories: list[TicketCategoryInput] = Field(min_length=1)

    model_config = ConfigDict(populate_by_name=True)

    @field_validator("coverImage")
    @classmethod
    def validate_cover_image(cls, value: str) -> str:
        val = value.strip()
        if val and not (val.startswith("http://") or val.startswith("https://")):
            raise ValueError("Cover image must be a valid http:// or https:// URL.")
        return val


class EventResponse(BaseModel):
    id: str
    organizerId: str
    title: str
    clubName: str
    category: str
    description: str
    date: datetime
    endDate: datetime | None = None
    location: str
    isOutdoor: bool
    latitude: float
    longitude: float
    coverImage: str
    featured: bool = False
    tags: list[str] = Field(default_factory=list)
    ticketCategories: list[TicketCategoryResponse] = Field(default_factory=list)
    userTicketId: str | None = None


class EventSummaryForTicket(BaseModel):
    id: str
    title: str
    clubName: str
    category: str
    date: datetime
    endDate: datetime | None = None
    location: str
    isOutdoor: bool
    coverImage: str
