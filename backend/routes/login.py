from fastapi import FastAPI, Depends, APIRouter, HTTPException, status
from backend.models.user import UserLogin
from backend.schemas.user_schema import User
from backend.utils.database import get_db
from sqlalchemy.orm import Session


route = APIRouter(prefix="/user",
                   tags=["User"])


@route.get("/")
def get_users(db: Session = Depends(get_db)):
    
    db_users = db.query(User).all()
    
    return db_users
    
@route.post("/")
def login(user:UserLogin, db: Session = Depends(get_db)):
    
    db_user = db.query(User).filter(User.email == user.email).first()
    
    if not db_user:
        
         raise HTTPException(status_code=404, detail="User not found")
    
    if user.password != db_user.password:
                raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, 
            detail="Wrong Credentials"
        )
         
         
    return db_user       
        
        
        
    
    
    return "User Not found"
    