import enum
from sqlalchemy import Enum


class UserRole(enum.Enum):
    customer = "customer"
    admin = "admin"