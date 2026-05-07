from typing import List

from fastapi import APIRouter, Depends, HTTPException
from backend.models.booking import Booking, BookingCreate
from backend.utils.supabasedb import verify_token, get_user_supabase
from datetime import datetime

router = APIRouter(prefix="/bookings", tags=["bookings"])

@router.post("/", response_model=Booking)
def create_booking(data: BookingCreate, auth=Depends(verify_token)):
    user_id = auth["payload"]["sub"]
    token = auth["token"]
    client = get_user_supabase(token)

    # 1. Find available agent
    agents = client.table("agents").select("id").eq("availability", True).execute().data
    if not agents:
        raise HTTPException(status_code=400, detail="No agents available")

    assigned_agent = None
    for agent in agents:
        # Check if agent has a booking at the same time
        conflict = client.table("bookings").select("id").eq("agent_id", agent["id"]).eq("scheduled_at", data.scheduled_at).execute().data
        if not conflict:
            assigned_agent = agent["id"]
            break

    if not assigned_agent:
        raise HTTPException(status_code=400, detail="All agents are busy at that time")
    scheduled_at_str = data.scheduled_at.isoformat()
    # 2. Insert booking
    response = client.table("bookings").insert({
        "user_id": user_id,
        "hostel_id": str(data.hostel_id),
        "agent_id": assigned_agent,
        "tour_type": data.tour_type,
        "scheduled_at": scheduled_at_str, 
        "status": "pending"
    }).execute()

    if not response.data:
        raise HTTPException(status_code=400, detail="Failed to create booking")

    return response.data[0]



@router.get("/", response_model=list[Booking])
def get_user_bookings(auth=Depends(verify_token)):
    user_id = auth["payload"]["sub"]
    token = auth["token"]

    client = get_user_supabase(token)
    response = client.table("bookings").select("*").eq("user_id", user_id).execute()
    return response.data


@router.get("/{booking_id}", response_model=Booking)
def get_booking(booking_id: str, auth=Depends(verify_token)):
    user_id = auth["payload"]["sub"]
    token = auth["token"]

    client = get_user_supabase(token)
    response = client.table("bookings").select("*").eq("id", booking_id).eq("user_id", user_id).execute()

    if not response.data:
        raise HTTPException(status_code=404, detail="Booking not found")

    return response.data[0]


