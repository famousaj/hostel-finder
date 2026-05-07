from sqlalchemy.orm import declarative_base
from sqlalchemy import Integer, Column, String,Enum
import enum

Base = declarative_base()


class Hostel(Base):
    __tablename__ = "hostels"
    
    id = Column(Integer, primary_key=True,index= True )
    name= Column (String)
    location= Column(String)
    price = Column (String)
    description = Column (String)