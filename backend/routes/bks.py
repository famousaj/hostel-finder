from typing import List

from fastapi import APIRouter, Depends, HTTPException
from backend.models.bk import BookingWithHostel, BookingWithDetails
from backend.utils.supabasedb import verify_token, get_user_supabase
from datetime import datetime
from uuid import UUID


router = APIRouter(prefix="/bks", tags=["bookings"])

@router.get("/bookings", response_model=List[BookingWithHostel])
def get_bookings(auth=Depends(verify_token)):
    user_id = auth["payload"]["sub"]
    token = auth["token"]

    supabase = get_user_supabase(token)
    response = supabase.table("bookings").select(
        "id, created_at, hostel_id, hostels(name, location, university, image_url)"
    ).eq("user_id", user_id).execute()

    bookings = []
    for b in response.data:
        hostel = b.get("hostels", {})
        bookings.append({
            "id": b["id"],
            "user_id": user_id,
            "hostel_id": b["hostel_id"],
            "created_at": b["created_at"],
            "hostel_name": hostel.get("name"),
            "location": hostel.get("location"),
            "university": hostel.get("university"),
            "image": hostel.get("image_url")   # ✅ include image here
        })

    return bookings


# Get a single booking with hostel + agent details
@router.get("/{booking_id}", response_model=BookingWithDetails)
def get_booking(booking_id: UUID, auth=Depends(verify_token)):
    user_id = auth["payload"]["sub"]
    token = auth["token"]
    client = get_user_supabase(token)

    response = client.table("bookings").select(
        "id, status, hostel_id, agent_id, "
        "hostels(name, location, university, distance, price, rooms, roommates, image_url), "
        "agents(name)"
    ).eq("id", str(booking_id)).eq("user_id", user_id).execute()

    if not response.data:
        raise HTTPException(status_code=404, detail="Booking not found")

    b = response.data[0]
    hostel = b.get("hostels", {})
    agent = b.get("agents", {})

    return BookingWithDetails(
        id=b["id"],
        status=b.get("status"),
        hostel_name=hostel.get("name"),
        location=hostel.get("location"),
        university=hostel.get("university"),
        distance=hostel.get("distance"),
        price=hostel.get("price"),
        rooms=hostel.get("rooms"),
        roommates=hostel.get("roommates"),
        agent=agent.get("name"),
        image=hostel.get("image_url")
    )


# Update booking status
@router.put("/{booking_id}/status", response_model=BookingWithDetails)
def update_booking_status(booking_id: UUID, status: dict, auth=Depends(verify_token)):
    user_id = auth["payload"]["sub"]
    token = auth["token"]
    client = get_user_supabase(token)

    response = client.table("bookings").update({"status": status["status"]}).eq("id", str(booking_id)).eq("user_id", user_id).execute()
    if not response.data:
        raise HTTPException(status_code=404, detail="Booking not found or update failed")

    b = response.data[0]
    hostel = b.get("hostels", {})
    agent = b.get("agents", {})

    return BookingWithDetails(
        id=b["id"],
        status=b.get("status"),
        hostel_name=hostel.get("name"),
        location=hostel.get("location"),
        university=hostel.get("university"),
        distance=hostel.get("distance"),
        price=hostel.get("price"),
        rooms=hostel.get("rooms"),
        roommates=hostel.get("roommates"),
        agent=agent.get("name"),
        image=hostel.get("image_url")
    )


# Delete booking
@router.delete("/{booking_id}")
def delete_booking(booking_id: UUID, auth=Depends(verify_token)):
    user_id = auth["payload"]["sub"]
    token = auth["token"]
    client = get_user_supabase(token)

    response = client.table("bookings").delete().eq("id", str(booking_id)).eq("user_id", user_id).execute()
    if not response.data:
        raise HTTPException(status_code=404, detail="Booking not found or delete failed")
    return {"message": "Booking deleted successfully"}