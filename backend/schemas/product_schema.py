from sqlalchemy import Integer,String,Float,Column
from sqlalchemy.ext.declarative import declarative_base

Base = declarative_base()

class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, index= True, primary_key= True)
    product_name = Column(String)
    description = Column(String)
    price= Column(Float)
    quantity= Column(Integer)