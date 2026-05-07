from sqlalchemy.orm import declarative_base
from sqlalchemy import Integer, Column, String,Enum
import enum

from backend.schemas.user_role import UserRole

Base = declarative_base()
class User(Base):
    
    __tablename__ = "users"
    
    id =Column(Integer,index= True, primary_key=True)
    name = Column(String(255))
    email= Column(String(255))
    password = Column(String(255))
    
    
    role = Column(Enum(UserRole), default=UserRole.customer, nullable=False)
    
    
