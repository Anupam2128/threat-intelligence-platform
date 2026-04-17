from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

DATABASE_URL = "postgresql://postgres:Passwd4postgresql@localhost:5432/tip_db"

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)