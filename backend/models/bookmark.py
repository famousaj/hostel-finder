from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class BookmarkCreate(BaseModel):
    hostel_id: str

class Bookmark(BaseModel):
    id: Optional[str] = None
    user_id: str
    hostel_id: str
    created_at: Optional[str] = None

    class Config:
        from_attributes = True  # Pydantic v2 replacement for orm_mode


class BookmarkWithHostel(BaseModel):
    id: str
    user_id: str
    hostel_id: str
    created_at: datetime
    hostel_name: Optional[str] = None
    location: Optional[str] = None
    university: Optional[str] = None