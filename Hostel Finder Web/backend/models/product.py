from pydantic import BaseModel

class Product(BaseModel):
    id : int
    product_name: str
    description: str
    price: float
    quantity: int
    