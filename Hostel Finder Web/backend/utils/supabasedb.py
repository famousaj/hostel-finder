import os
import requests
import logging
from dotenv import load_dotenv
from supabase import create_client, Client
from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt

# Load environment variables
load_dotenv(dotenv_path="backend/utils/.env")

SUPABASE_URL: str = str(os.getenv("SUPABASE_URL"))
SUPABASE_KEY: str = str(os.getenv("SUPABASE_KEY"))

logger = logging.getLogger("uvicorn.error")

# Global Supabase client (service role)
supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

# Security setup
security = HTTPBearer()
JWKS_URL = f"{SUPABASE_URL}/auth/v1/.well-known/jwks.json"

def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """
    Verify Supabase JWT and return both payload and raw token.
    """
    token = credentials.credentials
    try:
        jwks = requests.get(JWKS_URL).json()
        header = jwt.get_unverified_header(token)
        key = next(k for k in jwks["keys"] if k["kid"] == header["kid"])
        payload = jwt.decode(
            token,
            key,
            algorithms=["ES256"],   # ✅ using ES256
            options={"verify_aud": False}
        )
        
        return {"payload": payload, "token": token}
    except Exception as e:
        logger.error(f"JWT error: {e}")
        raise HTTPException(status_code=401, detail="Invalid token")

def get_user_supabase(token: str) -> Client:
    """
    Return a Supabase client scoped to the user's JWT.
    This ensures RLS policies evaluate auth.uid() correctly.
    """
    client = create_client(SUPABASE_URL, SUPABASE_KEY)
    client.postgrest.auth(token=token)
    return client
