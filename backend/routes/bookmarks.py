from fastapi import APIRouter, Depends, HTTPException
from typing import List
from backend.models.bookmark import Bookmark, BookmarkCreate,BookmarkWithHostel
from backend.utils.supabasedb import verify_token, get_user_supabase

router = APIRouter(prefix="/bookmarks", tags=["bookmarks"])

@router.post("/", response_model=Bookmark)
def create_bookmark(bookmark: BookmarkCreate, auth=Depends(verify_token)):
    user_id = auth["payload"]["sub"]
    token = auth["token"]

    supabase = get_user_supabase(token)

    # Check if bookmark already exists
    existing = supabase.table("bookmarks").select("*").eq("user_id", user_id).eq("hostel_id", bookmark.hostel_id).execute()
    if existing.data:
        raise HTTPException(status_code=400, detail="Already bookmarked")

    response = supabase.table("bookmarks").insert({
        "user_id": user_id,
        "hostel_id": bookmark.hostel_id
    }).execute()

    if not response.data:
        raise HTTPException(status_code=400, detail="Failed to create bookmark")
    return response.data[0]


@router.get("/", response_model=List[Bookmark])
def get_bookmarks(auth=Depends(verify_token)):
    user_id = auth["payload"]["sub"]
    token = auth["token"]

    supabase = get_user_supabase(token)
    response = supabase.table("bookmarks").select("*").eq("user_id", user_id).execute()
    return response.data

@router.delete("/{hostel_id}")
def delete_bookmark(hostel_id: str, auth=Depends(verify_token)):
    user_id = auth["payload"]["sub"]
    token = auth["token"]

    supabase = get_user_supabase(token)
    response = supabase.table("bookmarks").delete().eq("user_id", user_id).eq("hostel_id", hostel_id).execute()

    if not response.data:
        raise HTTPException(status_code=404, detail="Bookmark not found")
    return {"message": "Bookmark removed"}

@router.get("/books", response_model=List[BookmarkWithHostel])
def get_bookmarks2(auth=Depends(verify_token)):
    user_id = auth["payload"]["sub"]
    token = auth["token"]

    supabase = get_user_supabase(token)
    response = supabase.table("bookmarks").select(
        "id, created_at, hostel_id, hostels(name, location, university)"
    ).eq("user_id", user_id).execute()
    
    

    bookmarks = []
    for b in response.data:
        hostel = b.get("hostels", {})
        bookmarks.append({
            "id": b["id"],
            "user_id": user_id,
            "hostel_id": b["hostel_id"],
            "created_at": b["created_at"],
            "hostel_name": hostel.get("name"),
            "location": hostel.get("location"),
            "university": hostel.get("university"),
        })
        
       

    return bookmarks

@router.delete("/books/{bookmark_id}")
def delete_bookmark2(bookmark_id: str, auth=Depends(verify_token)):
    user_id = auth["payload"]["sub"]
    token = auth["token"]

    supabase = get_user_supabase(token)
    response = supabase.table("bookmarks") \
        .delete() \
        .eq("id", bookmark_id) \
        .eq("user_id", user_id) \
        .execute()

    if not response.data:
        raise HTTPException(status_code=404, detail="Bookmark not found")

    return {"message": "Bookmark removed"}