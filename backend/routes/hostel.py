from fastapi import APIRouter, Depends, HTTPException
from typing import List
from backend.models.hostel import Hostel
from backend.utils.supabasedb import supabase, verify_token, get_user_supabase

router = APIRouter(prefix="/hostels", tags=["hostels"])


# 🔹 Guest view
@router.get("/", response_model=List[Hostel])
def get_hostels():
    response = supabase.table("hostels").select("*").execute()
    hostels = response.data

    if not hostels:
        raise HTTPException(status_code=404, detail="No hostels found")

    for hostel in hostels:
        images_response = supabase.table("hostel_images") \
            .select("*") \
            .eq("hostel_id", hostel["id"]) \
            .execute()

        hostel["images"] = images_response.data or []
        hostel["bookmarked"] = False  # guests never bookmarked

    return hostels


# 🔹 Authenticated view
@router.get("/auth", response_model=List[Hostel])
def get_hostels_authenticated(auth=Depends(verify_token)):
    user_id = auth["payload"]["sub"]
    token = auth["token"]

    client = get_user_supabase(token)

    response = client.table("hostels").select("*").execute()
    hostels = response.data

    if not hostels:
        raise HTTPException(status_code=404, detail="No hostels found")

    # ✅ FIX: normalize IDs to string
    bookmarks = client.table("bookmarks") \
        .select("hostel_id") \
        .eq("user_id", user_id) \
        .execute()

    bookmarked_ids = {str(b["hostel_id"]) for b in bookmarks.data}

    for hostel in hostels:
        images_response = client.table("hostel_images") \
            .select("*") \
            .eq("hostel_id", hostel["id"]) \
            .execute()

        hostel["images"] = images_response.data or []

        # ✅ FIX: string comparison
        hostel["bookmarked"] = str(hostel["id"]) in bookmarked_ids

    return hostels


# -------------------------------
# Guest route: hostel details
# -------------------------------
@router.get("/{hostel_id}", response_model=Hostel)
def get_hostel(hostel_id: str):
    response = supabase.table("hostels").select("*").eq("id", hostel_id).execute()
    if not response.data:
        raise HTTPException(status_code=404, detail="Hostel not found")

    hostel = response.data[0]

    # Attach images
    images_response = supabase.table("hostel_images").select("*").eq("hostel_id", hostel_id).execute()
    hostel["images"] = images_response.data or []

    # Guests never see bookmarks
    hostel["bookmarked"] = False
    return hostel


# -------------------------------
# Authenticated route: hostel details with bookmark state
# -------------------------------
@router.get("/auth/{hostel_id}", response_model=Hostel)
def get_hostel_authenticated(hostel_id: str, auth=Depends(verify_token)):
    user_id = auth["payload"]["sub"]
    token = auth["token"]

    client = get_user_supabase(token)
    response = client.table("hostels").select("*").eq("id", hostel_id).execute()
    if not response.data:
        raise HTTPException(status_code=404, detail="Hostel not found")

    hostel = response.data[0]

    # Attach images
    images_response = client.table("hostel_images").select("*").eq("hostel_id", hostel_id).execute()
    hostel["images"] = images_response.data or []

    # Check bookmark state for this user
    bookmark = client.table("bookmarks").select("id").eq("user_id", user_id).eq("hostel_id", hostel_id).execute()
    hostel["bookmarked"] = bool(bookmark.data)

    return hostel