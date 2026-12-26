from datetime import datetime

from pydantic import BaseModel, Field

from app.schemas.event import EventSummaryForTicket


class ReserveTicketRequest(BaseModel):
    categoryId: str = Field(min_length=1)


class ScanTicketRequest(BaseModel):
    qrToken: str = Field(min_length=1, max_length=500)
    eventId: str | None = None


class TicketResponse(BaseModel):
    id: str
    code: str
    eventId: str
    userId: str
    categoryId: str
    categoryName: str
    price: int
    status: str
    qrToken: str
    reservedAt: datetime
    scannedAt: datetime | None = None
    holderName: str
    holderEmail: str
    event: EventSummaryForTicket | None = None


class ScanTicketResponse(BaseModel):
    result: str  # SUCCESS | ALREADY_USED | INVALID
    message: str
    previousScanTime: str | None = None
    scannedAt: datetime | None = None
    ticket: TicketResponse | None = None
