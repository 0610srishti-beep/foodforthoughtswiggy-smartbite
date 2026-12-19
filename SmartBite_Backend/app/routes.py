from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import FoodItem, Offer
from app.nlu import generate_ai_reply, parse_query
from app.pricing import quote_item
from app.recommender import answer_from_board, build_board, build_plan
from app.schemas import AskRequest, PlanRequest, Preferences

router = APIRouter()
DISCLAIMER = "Illustrative demo data. Not live Swiggy inventory or verified offers."


def menu_rows(db: Session):
    return [row.as_dict() for row in db.query(FoodItem).all()]


def offer_rows(db: Session):
    return [row.as_dict() for row in db.query(Offer).all()]


def make_summary(board: dict, prefs: Preferences) -> str:
    if not board["picks"]:
        near = board["closest"]
        if not near:
            return "No sample dishes currently match this diet preference."
        total = near["quote"]["estimatedTotal"]
        item = near["item"]
        return (
            f"Nothing on the sample board fits ₹{prefs.budget:g} after illustrative fees. "
            f"Closest is {item['name']} at an estimated payable of ₹{total:g}."
        )
    top = board["picks"][0]
    item = top["item"]
    total = top["quote"]["estimatedTotal"]
    return (
        f"{item['name']} from {item['restaurant']} is the strongest value "
        f"at an estimated payable of ₹{total:g} (menu ₹{item['price']:g}). {top['why']}. "
        f"{len(board['picks'])} sample meals fit that payable."
    )


@router.post("/recommend")
def recommend(prefs: Preferences, db: Session = Depends(get_db)):
    board = build_board(menu_rows(db), prefs, offer_rows(db))
    return {"summary": make_summary(board, prefs), "source": "illustrative_demo", "disclaimer": DISCLAIMER, **board}


@router.post("/ask")
def ask(request: AskRequest, db: Session = Depends(get_db)):
    message = request.message
    active_prefs, overrides = parse_query(message, request.prefs)
    board = build_board(menu_rows(db), active_prefs, offer_rows(db))
    if "budget" in overrides and not board["picks"]:
        return {
            "reply": (
                f"No demo meal fits within an estimated payable of ₹{active_prefs.budget:g}. "
                "Fees are included, so a lower menu price may still miss."
            ),
            "parsed": overrides,
        }
    ai_reply = generate_ai_reply(message, active_prefs, board)
    return {
        "reply": ai_reply or answer_from_board(message, active_prefs, board),
        "parsed": overrides,
    }


@router.post("/plan")
def plan(request: PlanRequest, db: Session = Depends(get_db)):
    return build_plan(menu_rows(db), request, offer_rows(db))


@router.get("/menu")
def get_menu(db: Session = Depends(get_db)):
    return {"items": menu_rows(db), "source": "illustrative_demo", "disclaimer": DISCLAIMER}


@router.get("/offers")
def get_offers(db: Session = Depends(get_db)):
    return {"offers": offer_rows(db), "source": "illustrative_demo", "disclaimer": DISCLAIMER}


class QuoteRequest(BaseModel):
    itemId: str
    qty: int = 1
    campus: str = "Anywhere"
    couponId: str | None = None


@router.post("/quote")
def quote(request: QuoteRequest, db: Session = Depends(get_db)):
    item = next((row for row in menu_rows(db) if row["id"] == request.itemId), None)
    if not item:
        return {"error": "Unknown demo item."}
    priced = dict(item)
    priced["price"] = item["price"] * max(1, request.qty)
    if item.get("originalPrice"):
        priced["originalPrice"] = item["originalPrice"] * max(1, request.qty)
    priced["serves"] = (item.get("serves") or 1) * max(1, request.qty)
    result = quote_item(priced, offer_rows(db), request.campus, request.couponId)
    return {"quote": result, "disclaimer": DISCLAIMER, "source": "illustrative_demo"}
