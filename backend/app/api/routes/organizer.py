from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import require_organizer
from app.models.user import User
from app.schemas.event import EventResponse
from app.services import event_service

router = APIRouter(prefix="/organizer", tags=["Organizer"])


@router.get("/events", response_model=list[EventResponse])
def list_my_events(
    organizer: User = Depends(require_organizer),
    db: Session = Depends(get_db),
):
    return event_service.list_organizer_events(db, organizer)


@router.get("/dashboard")
def get_dashboard(
    organizer: User = Depends(require_organizer),
    db: Session = Depends(get_db),
):
    return event_service.get_organizer_dashboard(db, organizer)
