from typing import List, Optional
from pydantic import BaseModel


class HostelImage(BaseModel):
    id: str
    hostel_id: str
    image_url: str


class Hostel(BaseModel):
    id: str
    name: str
    location: str
    price: float
    university: str
    distance: int
    rooms: int
    roommates : int
    gender: str
    description: Optional[str] = None
    image_url: Optional[str] = None  
    created_at: Optional[str] = None
    


    images: List[HostelImage] = []
    bookmarked: bool = False