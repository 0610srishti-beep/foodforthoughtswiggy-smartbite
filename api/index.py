import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

sys.path.insert(0, str(ROOT / "SmartBite_Backend"))

os.environ["DATABASE_URL"] = "sqlite:////tmp/smartbite.db"

from fastapi import FastAPI
from app.main import app as backend_app
from app.database import init_db

init_db()

app = FastAPI()
app.mount("/api", backend_app)
