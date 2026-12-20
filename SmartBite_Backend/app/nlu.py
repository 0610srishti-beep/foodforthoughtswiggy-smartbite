import os
import re
from typing import Optional

from pydantic import BaseModel

from app.schemas import Campus, Cuisine, Diet, MealTime, Preferences, Priority, Spice


class ParsedDelta(BaseModel):
    budget: Optional[float] = None
    mealTime: Optional[MealTime] = None
    diet: Optional[Diet] = None
    cuisines: Optional[list[Cuisine]] = None
    spice: Optional[Spice] = None
    priorities: Optional[list[Priority]] = None
    campus: Optional[Campus] = None


CUISINE_KEYWORDS: dict[str, Cuisine] = {
    "south indian": "South Indian",
    "dosa": "South Indian",
    "idli": "South Indian",
    "vada": "South Indian",
    "north indian": "North Indian",
    "paneer": "North Indian",
    "chole": "North Indian",
    "rajma": "North Indian",
    "thali": "North Indian",
    "biryani": "Biryani",
    "chinese": "Chinese",
    "momo": "Chinese",
    "noodles": "Chinese",
    "roll": "Rolls",
    "frankie": "Rolls",
    "street": "Street",
    "chaat": "Street",
    "cafe": "Cafe",
    "coffee": "Cafe",
    "pizza": "Cafe",
}

PRIORITY_KEYWORDS: dict[str, Priority] = {
    "protein": "protein",
    "gym": "protein",
    "workout": "protein",
    "filling": "filling",
    "heavy": "filling",
    "full": "filling",
    "light": "light",
    "healthy": "light",
    "diet": "light",
    "deal": "deals",
    "cheap": "deals",
    "discount": "deals",
    "offer": "deals",
    "save": "deals",
    "quick": "quick",
    "fast": "quick",
    "hurry": "quick",
    "urgent": "quick",
}

CAMPUS_KEYWORDS: dict[str, Campus] = {
    "north gate": "North Gate",
    "hostel circle": "Hostel Circle",
    "hostel": "Hostel Circle",
    "library lawn": "Library Lawn",
    "library": "Library Lawn",
    "south mess": "South Mess",
    "mess": "South Mess",
}


def extract_budget(message: str) -> Optional[float]:
    patterns = [
        r"(?:₹|rs\.?|inr)\s*(\d+(?:\.\d+)?)",
        r"\b(?:under|below|less than|within|up to|upto|budget(?: of)?)\s*(?:₹|rs\.?|inr)?\s*(\d+(?:\.\d+)?)",
        r"\b(\d+(?:\.\d+)?)\s*(?:rupees?|rs\.?)\b",
    ]
    for pattern in patterns:
        match = re.search(pattern, message, re.IGNORECASE)
        if match:
            return float(match.group(1))
    return None


def heuristic_parse(message: str) -> ParsedDelta:
    q = message.lower()

    budget = extract_budget(message)

    diet: Optional[Diet] = None
    if any(w in q for w in ("non-veg", "non veg", "chicken", "mutton", "fish")):
        diet = "non-veg"
    elif "anything" in q or "no preference" in q:
        diet = "anything"
    elif "egg" in q:
        diet = "egg"
    elif any(w in q for w in ("veg", "vegetarian")):
        diet = "veg"

    spice: Optional[Spice] = None
    if any(w in q for w in ("mild", "less spicy", "not spicy", "no spice")):
        spice = "mild"
    elif any(w in q for w in ("hot", "spicy", "teekha", "fiery")):
        spice = "hot"
    elif "medium" in q:
        spice = "medium"

    meal_time: Optional[MealTime] = None
    if "breakfast" in q or "morning" in q:
        meal_time = "breakfast"
    elif "lunch" in q or "afternoon" in q:
        meal_time = "lunch"
    elif "snack" in q or "evening" in q:
        meal_time = "snacks"
    elif "dinner" in q or "night" in q:
        meal_time = "dinner"

    cuisines = list(dict.fromkeys(v for k, v in CUISINE_KEYWORDS.items() if k in q)) or None
    priorities = list(dict.fromkeys(v for k, v in PRIORITY_KEYWORDS.items() if k in q)) or None

    campus: Optional[Campus] = None
    for k, v in CAMPUS_KEYWORDS.items():
        if k in q:
            campus = v
            break

    return ParsedDelta(
        budget=budget,
        mealTime=meal_time,
        diet=diet,
        cuisines=cuisines,
        spice=spice,
        priorities=priorities,
        campus=campus,
    )


def parse_query(message: str, base_prefs: Preferences) -> tuple[Preferences, dict]:
    """Return (updated_prefs, extracted_overrides)."""
    delta: Optional[ParsedDelta] = None
    api_key = os.getenv("GEMINI_API_KEY")

    if api_key:
        try:
            from google import genai
            from google.genai import types

            client = genai.Client(api_key=api_key)
            model = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
            response = client.models.generate_content(
                model=model,
                contents=(
                    "Extract only the food preferences explicitly mentioned in the user's message. "
                    "Leave unmentioned fields as null.\n"
                    f"Message: {message}"
                ),
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    response_schema=ParsedDelta,
                    temperature=0.0,
                ),
            )
            if response.text:
                delta = ParsedDelta.model_validate_json(response.text)
        except Exception:
            delta = None

    if delta is None:
        delta = heuristic_parse(message)

    overrides = delta.model_dump(exclude_none=True)
    updated_prefs = base_prefs.model_copy(update=overrides) if overrides else base_prefs
    return updated_prefs, overrides


def generate_ai_reply(message: str, prefs: Preferences, board: dict) -> Optional[str]:
    """Use Gemini to write a natural, conversational reply grounded in real menu picks."""
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        return None

    picks = board.get("picks", [])[:6]
    stretch = board.get("stretch", [])[:2]

    menu_lines = [
        f"- {r['item']['name']} from {r['item']['restaurant']} | menu ₹{r['item']['price']:g} "
        f"| est. payable ₹{r['quote']['estimatedTotal']:g} | coupon: {r['quote']['couponReason']} "
        f"| {r['item']['cuisine']} | {r['item']['diet']} | spice: {r['item']['spice']}"
        for r in picks
    ]
    stretch_lines = [
        f"- {r['item']['name']} from {r['item']['restaurant']} | est. payable ₹{r['quote']['estimatedTotal']:g} "
        f"(₹{r['overBy']:g} over the payable ceiling)"
        for r in stretch
    ]

    prompt = (
        "You are SmartBite, a friendly, sharp food-ordering AI for Indian college students.\n"
        "Answer the student's question naturally in 2-4 concise sentences.\n"
        "STRICT RULES:\n"
        "- Only mention dishes from the lists below. Never invent a dish, price, or coupon code.\n"
        "- Talk about estimated payable, not the menu sticker alone.\n"
        "- Say the figures are illustrative demo data, not a live Swiggy bill.\n"
        "- If they ask for something else or exclude a dish, skip it and recommend the next best option.\n\n"
        f"Student preferences: budget ₹{prefs.budget:g}, meal {prefs.mealTime}, "
        f"diet {prefs.diet}, spice {prefs.spice}, cuisines {prefs.cuisines or 'any'}, "
        f"priorities {prefs.priorities or 'none'}.\n\n"
        "Matching dishes inside budget:\n"
        + ("\n".join(menu_lines) if menu_lines else "None.")
        + "\n\nSlightly over budget (stretch options):\n"
        + ("\n".join(stretch_lines) if stretch_lines else "None.")
        + f"\n\nStudent question: {message}"
    )

    try:
        from google import genai

        client = genai.Client(api_key=api_key)
        model = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")
        response = client.models.generate_content(model=model, contents=prompt)
        if response.text and response.text.strip():
            return response.text.strip()
    except Exception as e:
        print("Gemini error:", getattr(e, "status", None), getattr(e, "message", "Unknown error"), flush=True)
        return None
    return None
