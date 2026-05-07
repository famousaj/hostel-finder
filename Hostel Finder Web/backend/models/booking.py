from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from uuid import UUID

class BookingCreate(BaseModel):
    hostel_id: UUID
    tour_type: str
    scheduled_at: datetime

class Booking(BaseModel):
    id: UUID
    user_id: UUID
    hostel_id: UUID
    agent_id: Optional[UUID]
    
    status: str
    tour_type: str
    scheduled_at: datetime
    created_at: datetime

    class Config:
        from_attributes = True


    