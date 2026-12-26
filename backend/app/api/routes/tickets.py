from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user, require_organizer
from app.models.user import User
from app.schemas.ticket import ScanTicketRequest, ScanTicketResponse, TicketResponse
from app.services import ticket_service

router = APIRouter(prefix="/tickets", tags=["Tickets"])


@router.get("/me", response_model=list[TicketResponse])
def list_my_tickets(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return ticket_service.list_user_tickets(db, current_user)


@router.get("/{ticket_id}", response_model=TicketResponse)
def get_ticket(
    ticket_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return ticket_service.get_ticket_by_id(db, ticket_id, current_user)


@router.post("/scan", response_model=ScanTicketResponse)
def scan_ticket(
    payload: ScanTicketRequest,
    organizer: User = Depends(require_organizer),
    db: Session = Depends(get_db),
):
    return ticket_service.scan_and_validate_ticket(
        db, organizer=organizer, qr_token=payload.qrToken, event_id=payload.eventId
    )
