from fastapi import APIRouter

from app.api.routes import auth, events, organizer, tickets

api_router = APIRouter(prefix="/api/v1")
api_router.include_router(auth.router)
api_router.include_router(events.router)
api_router.include_router(organizer.router)
api_router.include_router(tickets.router)
