from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import router
from app.database import init_db

app = FastAPI(
    title="SmartBite AI API",
    description="Student deals API. Prices in /recommend are estimated payables on illustrative demo data, not live Swiggy carts.",
    version="1.0.0",
)

# Saloni's Vite dev server runs on port 8080 in the supplied frontend package.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:8080",
        "http://127.0.0.1:8080",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router)

@app.on_event("startup")
def startup() -> None:
    init_db()

@app.get("/")
def home():
    return {"message": "Welcome to SmartBite AI API", "status": "running"}

@app.get("/health")
def health():
    return {"status": "healthy"}
