from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from uuid import UUID

class BookingWithHostel(BaseModel):
    id: str
    user_id: str
    hostel_id: str
    created_at: datetime
    hostel_name: Optional[str]
    location: Optional[str]
    university: Optional[str]
    image: Optional[str]   # ✅ single image

    
    


class BookingWithDetails(BaseModel):
    id: str
    status: Optional[str]

    hostel_name: Optional[str]
    location: Optional[str]
    university: Optional[str]
    distance: Optional[int]
    price: Optional[float]
    rooms: Optional[int]
    roommates: Optional[int]
    agent: Optional[str]
    image: Optional[str]