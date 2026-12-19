import os
from dotenv import load_dotenv
from sqlalchemy import create_engine, inspect
from sqlalchemy.orm import DeclarativeBase, sessionmaker

load_dotenv()

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "sqlite:///./smartbite.db",
)
connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}
engine = create_engine(DATABASE_URL, pool_pre_ping=True, connect_args=connect_args)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)

class Base(DeclarativeBase):
    pass

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def init_db():
    from app.catalog import load_items, load_offers
    from app.models import FoodItem, Offer

    items = load_items()
    offers = load_offers()
    inspector = inspect(engine)
    if DATABASE_URL.startswith("sqlite") and inspector.has_table("food_items"):
        columns = {column["name"] for column in inspector.get_columns("food_items")}
        with SessionLocal() as db:
            stale = "serves" not in columns or db.query(FoodItem).count() != len(items)
        if stale:
            Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        if db.query(FoodItem).count() == 0:
            db.add_all([FoodItem(**item) for item in items])
            db.add_all([Offer(**offer) for offer in offers])
            db.commit()
