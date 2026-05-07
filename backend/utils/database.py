from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker


db_url = "mysql+pymysql://root:Root05666@localhost/legacy_shop"
engine = create_engine(db_url)
session = sessionmaker(autoflush=False, autocommit= False, bind=engine)

def get_db():
    db = session()
    try:
        yield db
        
    finally:
        db.close()
