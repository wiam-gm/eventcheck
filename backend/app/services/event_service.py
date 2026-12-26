from fastapi import HTTPException, status
from sqlalchemy import or_, select
from sqlalchemy.orm import Session, selectinload

from app.models.event import Event, TicketCategory
from app.models.ticket import Ticket, TicketStatus
from app.models.user import User
from app.schemas.event import EventResponse, EventUpsertRequest, TicketCategoryResponse
from app.services.ticket_service import serialize_ticket

DEFAULT_COVER_URL = (
    "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80"
)


def serialize_event(event: Event, user_ticket_id: str | None = None) -> EventResponse:
    tags = [t.strip() for t in event.tags_csv.split(",") if t.strip()]
    return EventResponse(
        id=event.id,
        organizerId=event.organizer_id,
        title=event.title,
        clubName=event.club_name,
        category=event.category,
        description=event.description,
        date=event.date,
        endDate=event.end_date,
        location=event.location,
        isOutdoor=event.is_outdoor,
        latitude=event.latitude,
        longitude=event.longitude,
        coverImage=event.cover_image or DEFAULT_COVER_URL,
        featured=event.featured,
        tags=tags,
        ticketCategories=[
            TicketCategoryResponse(
                id=c.id,
                name=c.name,
                price=c.price,
                quota=c.quota,
                sold=c.sold,
                description=c.description,
            )
            for c in event.ticket_categories
        ],
        userTicketId=user_ticket_id,
    )


def list_public_events(
    db: Session,
    search: str | None = None,
    category: str | None = None,
    outdoor: bool | None = None,
    pricing: str | None = None,
) -> list[EventResponse]:
    stmt = select(Event).options(selectinload(Event.ticket_categories))

    if search and search.strip():
        pattern = f"%{search.strip()}%"
        stmt = stmt.where(
            or_(
                Event.title.ilike(pattern),
                Event.club_name.ilike(pattern),
                Event.location.ilike(pattern),
                Event.tags_csv.ilike(pattern),
            )
        )

    if category and category != "All":
        stmt = stmt.where(Event.category == category)

    if outdoor is True:
        stmt = stmt.where(Event.is_outdoor.is_(True))

    stmt = stmt.order_by(Event.date.asc())
    events = list(db.scalars(stmt).unique().all())

    if pricing == "free":
        events = [e for e in events if any(c.price == 0 for c in e.ticket_categories)]

    return [serialize_event(e) for e in events]


def get_event_detail(db: Session, event_id: str, current_user: User | None) -> EventResponse:
    event = db.scalar(
        select(Event).options(selectinload(Event.ticket_categories)).where(Event.id == event_id)
    )
    if not event:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Event not found.")

    user_ticket_id = None
    if current_user:
        user_ticket = db.scalar(
            select(Ticket.id).where(Ticket.event_id == event_id, Ticket.user_id == current_user.id)
        )
        user_ticket_id = user_ticket

    return serialize_event(event, user_ticket_id=user_ticket_id)


def list_organizer_events(db: Session, organizer: User) -> list[EventResponse]:
    events = list(
        db.scalars(
            select(Event)
            .options(selectinload(Event.ticket_categories))
            .where(Event.organizer_id == organizer.id)
            .order_by(Event.date.asc())
        )
        .unique()
        .all()
    )
    return [serialize_event(e) for e in events]


def create_event(db: Session, organizer: User, payload: EventUpsertRequest) -> EventResponse:
    event = Event(
        organizer_id=organizer.id,
        title=payload.title.strip(),
        club_name=payload.clubName.strip(),
        category=payload.category.strip(),
        description=payload.description.strip(),
        date=payload.date,
        end_date=payload.endDate,
        location=payload.location.strip(),
        is_outdoor=payload.isOutdoor,
        latitude=payload.latitude,
        longitude=payload.longitude,
        cover_image=payload.coverImage.strip() or DEFAULT_COVER_URL,
        tags_csv=",".join(t.strip() for t in payload.tags if t.strip()),
    )
    for cat in payload.ticketCategories:
        event.ticket_categories.append(
            TicketCategory(
                name=cat.name.strip(),
                price=cat.price,
                quota=cat.quota,
                sold=0,
                description=cat.description.strip(),
            )
        )

    db.add(event)
    db.commit()
    db.refresh(event)
    return get_event_detail(db, event.id, None)


def update_event(
    db: Session, organizer: User, event_id: str, payload: EventUpsertRequest
) -> EventResponse:
    event = db.scalar(
        select(Event).options(selectinload(Event.ticket_categories)).where(Event.id == event_id)
    )
    if not event:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Event not found.")
    if event.organizer_id != organizer.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only modify events you created.",
        )

    event.title = payload.title.strip()
    event.club_name = payload.clubName.strip()
    event.category = payload.category.strip()
    event.description = payload.description.strip()
    event.date = payload.date
    event.end_date = payload.endDate
    event.location = payload.location.strip()
    event.is_outdoor = payload.isOutdoor
    event.latitude = payload.latitude
    event.longitude = payload.longitude
    if payload.coverImage.strip():
        event.cover_image = payload.coverImage.strip()
    event.tags_csv = ",".join(t.strip() for t in payload.tags if t.strip())

    existing_by_id = {c.id: c for c in event.ticket_categories}
    kept_ids: set[str] = set()

    for cat_in in payload.ticketCategories:
        if cat_in.id and cat_in.id in existing_by_id:
            cat = existing_by_id[cat_in.id]
            if cat_in.quota < cat.sold:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=(
                        f"Quota for '{cat.name}' cannot be lower than already sold ({cat.sold})."
                    ),
                )
            cat.name = cat_in.name.strip()
            cat.price = cat_in.price
            cat.quota = cat_in.quota
            cat.description = cat_in.description.strip()
            kept_ids.add(cat.id)
        else:
            db.add(
                TicketCategory(
                    event_id=event.id,
                    name=cat_in.name.strip(),
                    price=cat_in.price,
                    quota=cat_in.quota,
                    sold=0,
                    description=cat_in.description.strip(),
                )
            )

    for existing_id, existing_cat in existing_by_id.items():
        if existing_id not in kept_ids:
            if existing_cat.sold > 0:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail=f"Cannot delete category '{existing_cat.name}' with sold tickets.",
                )
            db.delete(existing_cat)

    db.commit()
    return get_event_detail(db, event.id, None)


def delete_event(db: Session, organizer: User, event_id: str) -> None:
    event = db.get(Event, event_id)
    if not event:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Event not found.")
    if event.organizer_id != organizer.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only delete events you created.",
        )
    db.delete(event)
    db.commit()


def get_organizer_dashboard(db: Session, organizer: User) -> dict:
    events = list(
        db.scalars(
            select(Event)
            .options(selectinload(Event.ticket_categories))
            .where(Event.organizer_id == organizer.id)
            .order_by(Event.date.asc())
        )
        .unique()
        .all()
    )
    event_ids = [e.id for e in events]

    tickets = []
    if event_ids:
        tickets = list(
            db.scalars(
                select(Ticket)
                .options(selectinload(Ticket.event), selectinload(Ticket.user))
                .where(Ticket.event_id.in_(event_ids))
            )
            .unique()
            .all()
        )

    total_capacity = sum(c.quota for e in events for c in e.ticket_categories)
    total_sold = sum(c.sold for e in events for c in e.ticket_categories)
    checked_in = sum(1 for t in tickets if t.status == TicketStatus.UTILISE.value)
    fill_rate = round((total_sold / total_capacity) * 100) if total_capacity > 0 else 0

    recent_scans = sorted(
        [t for t in tickets if t.scanned_at is not None],
        key=lambda t: t.scanned_at,
        reverse=True,
    )[:6]

    return {
        "stats": {
            "activeEvents": len(events),
            "ticketsIssued": total_sold,
            "totalCapacity": total_capacity,
            "checkedIn": checked_in,
            "fillRate": fill_rate,
        },
        "events": [serialize_event(e) for e in events],
        "recentScans": [serialize_ticket(t) for t in recent_scans],
    }


def get_event_attendees(db: Session, organizer: User, event_id: str) -> list:
    event = db.get(Event, event_id)
    if not event:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Event not found.")
    if event.organizer_id != organizer.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have access to this event attendee list.",
        )

    tickets = list(
        db.scalars(
            select(Ticket)
            .options(selectinload(Ticket.event), selectinload(Ticket.user))
            .where(Ticket.event_id == event_id)
            .order_by(Ticket.reserved_at.desc())
        )
        .unique()
        .all()
    )
    return [serialize_ticket(t) for t in tickets]
