from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user, get_optional_user, require_organizer
from app.models.user import User
from app.schemas.event import EventResponse, EventUpsertRequest
from app.schemas.ticket import ReserveTicketRequest, TicketResponse
from app.services import event_service, ticket_service, weather_service

router = APIRouter(prefix="/events", tags=["Events"])


@router.get("", response_model=list[EventResponse])
def list_events(
    search: str | None = Query(default=None),
    category: str | None = Query(default=None),
    outdoor: bool | None = Query(default=None),
    pricing: str | None = Query(default=None),
    db: Session = Depends(get_db),
):
    return event_service.list_public_events(
        db, search=search, category=category, outdoor=outdoor, pricing=pricing
    )


@router.get("/{event_id}", response_model=EventResponse)
def get_event(
    event_id: str,
    current_user: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    return event_service.get_event_detail(db, event_id, current_user)


@router.get("/{event_id}/weather")
async def get_event_weather(event_id: str, db: Session = Depends(get_db)):
    event = event_service.get_event_detail(db, event_id, None)
    if not event.isOutdoor:
        return {"eligible": False, "forecast": None}
    try:
        forecast = await weather_service.fetch_event_weather(
            latitude=event.latitude,
            longitude=event.longitude,
            event_date=event.date,
        )
        return {"eligible": forecast is not None, "forecast": forecast}
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Weather forecast service is temporarily unavailable.",
        ) from exc


@router.post("", response_model=EventResponse, status_code=status.HTTP_201_CREATED)
def create_event(
    payload: EventUpsertRequest,
    organizer: User = Depends(require_organizer),
    db: Session = Depends(get_db),
):
    return event_service.create_event(db, organizer, payload)


@router.put("/{event_id}", response_model=EventResponse)
def update_event(
    event_id: str,
    payload: EventUpsertRequest,
    organizer: User = Depends(require_organizer),
    db: Session = Depends(get_db),
):
    return event_service.update_event(db, organizer, event_id, payload)


@router.delete("/{event_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_event(
    event_id: str,
    organizer: User = Depends(require_organizer),
    db: Session = Depends(get_db),
):
    event_service.delete_event(db, organizer, event_id)
    return None


@router.get("/{event_id}/attendees", response_model=list[TicketResponse])
def get_attendees(
    event_id: str,
    organizer: User = Depends(require_organizer),
    db: Session = Depends(get_db),
):
    return event_service.get_event_attendees(db, organizer, event_id)


@router.post(
    "/{event_id}/reserve",
    response_model=TicketResponse,
    status_code=status.HTTP_201_CREATED,
)
def reserve_ticket(
    event_id: str,
    payload: ReserveTicketRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return ticket_service.reserve_ticket_atomic(db, event_id, payload.categoryId, current_user)
