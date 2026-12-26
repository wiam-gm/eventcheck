import uuid
from datetime import UTC, datetime
from typing import TYPE_CHECKING

from sqlalchemy import Boolean, DateTime, Float, ForeignKey, Index, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base

if TYPE_CHECKING:
    from app.models.ticket import Ticket
    from app.models.user import User


class Event(Base):
    __tablename__ = "events"
    __table_args__ = (
        Index("ix_events_date_category", "date", "category"),
        Index("ix_events_organizer_date", "organizer_id", "date"),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    organizer_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    title: Mapped[str] = mapped_column(String(180), nullable=False)
    club_name: Mapped[str] = mapped_column(String(140), nullable=False)
    category: Mapped[str] = mapped_column(String(60), nullable=False, index=True)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    date: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, index=True)
    end_date: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    location: Mapped[str] = mapped_column(String(220), nullable=False)
    is_outdoor: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False, index=True)
    latitude: Mapped[float] = mapped_column(Float, nullable=False, default=36.7118)
    longitude: Mapped[float] = mapped_column(Float, nullable=False, default=3.1828)
    cover_image: Mapped[str] = mapped_column(String(500), nullable=False, default="")
    featured: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    tags_csv: Mapped[str] = mapped_column(String(300), nullable=False, default="")
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=lambda: datetime.now(UTC)
    )

    organizer: Mapped["User"] = relationship("User", back_populates="organized_events")
    ticket_categories: Mapped[list["TicketCategory"]] = relationship(
        "TicketCategory",
        back_populates="event",
        cascade="all, delete-orphan",
        order_by="TicketCategory.price.asc()",
    )
    tickets: Mapped[list["Ticket"]] = relationship(
        "Ticket", back_populates="event", cascade="all, delete-orphan"
    )


class TicketCategory(Base):
    __tablename__ = "ticket_categories"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    event_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("events.id", ondelete="CASCADE"), nullable=False, index=True
    )
    name: Mapped[str] = mapped_column(String(80), nullable=False)
    price: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    quota: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    sold: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    description: Mapped[str] = mapped_column(String(280), nullable=False, default="")

    event: Mapped["Event"] = relationship("Event", back_populates="ticket_categories")
    tickets: Mapped[list["Ticket"]] = relationship("Ticket", back_populates="category")
