import secrets
import uuid
from datetime import UTC, datetime

from fastapi import HTTPException, status
from sqlalchemy import select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, selectinload

from app.core.security import sign_qr_token, verify_qr_token
from app.models.event import Event, TicketCategory
from app.models.ticket import Ticket, TicketStatus
from app.models.user import User, UserRole
from app.schemas.event import EventSummaryForTicket
from app.schemas.ticket import ScanTicketResponse, TicketResponse


def _generate_ticket_code() -> str:
    return f"EC-{secrets.token_hex(3).upper()}"


def _format_hhmm(dt: datetime | None) -> str:
    if not dt:
        return "--:--"
    return dt.strftime("%H:%M")


def serialize_ticket(ticket: Ticket) -> TicketResponse:
    event_summary = None
    if ticket.event:
        event_summary = EventSummaryForTicket(
            id=ticket.event.id,
            title=ticket.event.title,
            clubName=ticket.event.club_name,
            category=ticket.event.category,
            date=ticket.event.date,
            endDate=ticket.event.end_date,
            location=ticket.event.location,
            isOutdoor=ticket.event.is_outdoor,
            coverImage=ticket.event.cover_image,
        )

    return TicketResponse(
        id=ticket.id,
        code=ticket.code,
        eventId=ticket.event_id,
        userId=ticket.user_id,
        categoryId=ticket.category_id,
        categoryName=ticket.category_name,
        price=ticket.price,
        status=ticket.status,
        qrToken=ticket.qr_token,
        reservedAt=ticket.reserved_at,
        scannedAt=ticket.scanned_at,
        holderName=ticket.user.full_name if ticket.user else "Guest Attendee",
        holderEmail=ticket.user.email if ticket.user else "",
        event=event_summary,
    )


def reserve_ticket_atomic(
    db: Session,
    event_id: str,
    category_id: str,
    user: User,
) -> TicketResponse:
    """
    Atomic reservation enforcing BOTH mandatory business rules:
    1. Zero overbooking via conditional UPDATE ... WHERE sold < quota.
    2. Uniqueness (1 ticket per user per event) via pre-check + UNIQUE(event_id, user_id).
    """
    event = db.get(Event, event_id)
    if not event:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Event not found.")

    category = db.scalar(
        select(TicketCategory).where(
            TicketCategory.id == category_id,
            TicketCategory.event_id == event_id,
        )
    )
    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Selected ticket category does not exist for this event.",
        )

    # Fast check for 1-ticket-per-user-per-event
    existing = db.scalar(
        select(Ticket.id).where(Ticket.event_id == event_id, Ticket.user_id == user.id)
    )
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="You already hold a ticket for this event (1 ticket per person).",
        )

    # Atomic conditional seat increment (prevents race-condition overbooking)
    result = db.execute(
        update(TicketCategory)
        .where(
            TicketCategory.id == category_id,
            TicketCategory.event_id == event_id,
            TicketCategory.sold < TicketCategory.quota,
        )
        .values(sold=TicketCategory.sold + 1)
    )
    if result.rowcount == 0:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f'The "{category.name}" category is sold out.',
        )

    ticket_id = str(uuid.uuid4())
    code = _generate_ticket_code()
    qr_token = sign_qr_token(
        ticket_id=ticket_id,
        event_id=event_id,
        user_id=user.id,
        code=code,
    )

    ticket = Ticket(
        id=ticket_id,
        code=code,
        event_id=event_id,
        user_id=user.id,
        category_id=category.id,
        category_name=category.name,
        price=category.price,
        status=TicketStatus.VALIDE.value,
        qr_token=qr_token,
        reserved_at=datetime.now(UTC),
    )
    db.add(ticket)

    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="You already hold a ticket for this event (1 ticket per person).",
        ) from exc

    hydrated = db.scalar(
        select(Ticket)
        .options(selectinload(Ticket.event), selectinload(Ticket.user))
        .where(Ticket.id == ticket_id)
    )
    return serialize_ticket(hydrated)


def list_user_tickets(db: Session, user: User) -> list[TicketResponse]:
    tickets = list(
        db.scalars(
            select(Ticket)
            .options(selectinload(Ticket.event), selectinload(Ticket.user))
            .where(Ticket.user_id == user.id)
            .order_by(Ticket.reserved_at.desc())
        )
        .unique()
        .all()
    )
    return [serialize_ticket(t) for t in tickets]


def get_ticket_by_id(db: Session, ticket_id: str, current_user: User) -> TicketResponse:
    ticket = db.scalar(
        select(Ticket)
        .options(selectinload(Ticket.event), selectinload(Ticket.user))
        .where(Ticket.id == ticket_id)
    )
    if not ticket:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ticket not found.")

    # Strict ownership / RBAC check
    is_owner = ticket.user_id == current_user.id
    is_event_organizer = (
        current_user.role == UserRole.ORGANIZER.value
        and ticket.event
        and ticket.event.organizer_id == current_user.id
    )
    if not is_owner and not is_event_organizer:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to view this ticket.",
        )

    return serialize_ticket(ticket)


def scan_and_validate_ticket(
    db: Session,
    organizer: User,
    qr_token: str,
    event_id: str | None = None,
) -> ScanTicketResponse:
    """
    Verifies HMAC-SHA256 signature and performs atomic state transition:
    VALIDE -> UTILISE (records UTC timestamp).
    Any subsequent scan returns ALREADY_USED with exact HH:MM alert.
    """
    parsed = verify_qr_token(qr_token)
    if not parsed:
        return ScanTicketResponse(
            result="INVALID",
            message="Invalid or tampered QR code signature. Access denied.",
        )

    ticket = db.scalar(
        select(Ticket)
        .options(selectinload(Ticket.event), selectinload(Ticket.user))
        .where(Ticket.id == parsed["ticket_id"], Ticket.qr_token == qr_token.strip())
    )
    if not ticket:
        return ScanTicketResponse(
            result="INVALID",
            message="No matching ticket record found for this signed token.",
        )

    # Organizer ownership verification
    if ticket.event and ticket.event.organizer_id != organizer.id:
        return ScanTicketResponse(
            result="INVALID",
            message="This ticket belongs to another organizer's event.",
        )

    if event_id and ticket.event_id != event_id:
        return ScanTicketResponse(
            result="INVALID",
            message="This ticket belongs to a different event.",
            ticket=serialize_ticket(ticket),
            scannedAt=ticket.scanned_at,
        )

    now = datetime.now(UTC)
    # Atomic transition VALIDE -> UTILISE (immune to simultaneous double-scan races)
    updated = db.execute(
        update(Ticket)
        .where(Ticket.id == ticket.id, Ticket.status == TicketStatus.VALIDE.value)
        .values(status=TicketStatus.UTILISE.value, scanned_at=now)
    )
    db.commit()

    db.refresh(ticket)
    if updated.rowcount == 0:
        prev_time = _format_hhmm(ticket.scanned_at)
        return ScanTicketResponse(
            result="ALREADY_USED",
            message=f"Déjà scanné à {prev_time} — Already scanned at {prev_time}",
            previousScanTime=prev_time,
            scannedAt=ticket.scanned_at,
            ticket=serialize_ticket(ticket),
        )

    return ScanTicketResponse(
        result="SUCCESS",
        message="Valid ticket — Check-in confirmed.",
        scannedAt=ticket.scanned_at,
        ticket=serialize_ticket(ticket),
    )
