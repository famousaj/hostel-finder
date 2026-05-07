import requests
from fastapi import APIRouter, Depends, HTTPException
from datetime import datetime
import base64
from dotenv import load_dotenv
import os

from backend.utils.supabasedb import verify_token

router = APIRouter()

load_dotenv(dotenv_path="backend/routes/.env")
CONSUMER_KEY : str= str(os.getenv("MPESA_CONSUMER_KEY"))
CONSUMER_SECRET: str = str(os.getenv("MPESA_CONSUMER_SECRET"))
BUSINESS_SHORTCODE: str = str(os.getenv("MPESA_BUSINESS_SHORTCODE"))
PASSKEY: str = str(os.getenv("MPESA_PASSKEY"))

def get_access_token():
    res = requests.get(
        "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials",
        auth=(CONSUMER_KEY, CONSUMER_SECRET)
    )
    return res.json()["access_token"]

@router.post("/payments/mpesa")
def mpesa_payment(data: dict, auth=Depends(verify_token)):
    phone = data["phone"]
    amount = data["amount"]
    booking = data["booking"]

    access_token = get_access_token()
    headers = {"Authorization": f"Bearer {access_token}"}

    timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
    password = base64.b64encode((BUSINESS_SHORTCODE + PASSKEY + timestamp).encode()).decode()

    payload = {
        "BusinessShortCode": BUSINESS_SHORTCODE,
        "Password": password,
        "Timestamp": timestamp,
        "TransactionType": "CustomerPayBillOnline",
        "Amount": amount,
        "PartyA": phone,
        "PartyB": BUSINESS_SHORTCODE,
        "PhoneNumber": phone,
        "CallBackURL": "https://your-backend.com/payments/mpesa/callback",
        "AccountReference": "HostelTour",
        "TransactionDesc": "Hostel Tour Booking"
    }

    res = requests.post(
        "https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest",
        json=payload,
        headers=headers
    )

    if res.status_code != 200:
        raise HTTPException(status_code=400, detail=res.json())

    return {"message": "STK Push initiated", "response": res.json()}

@router.post("/payments/mpesa/callback")
def mpesa_callback(data: dict):
    # Check if payment was successful
    result_code = data["Body"]["stkCallback"]["ResultCode"]
    if result_code == 0:
        # Payment successful → create booking
        booking_details = data["Body"]["stkCallback"]["CallbackMetadata"]
        # Call your booking creation logic here
        return {"status": "success", "booking": booking_details}
    else:
        return {"status": "failed", "reason": data["Body"]["stkCallback"]["ResultDesc"]}

