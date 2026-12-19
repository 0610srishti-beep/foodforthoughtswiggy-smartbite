from app.pricing import quote_item
from app.schemas import Preferences

def diet_ok(diet: str, item: dict) -> bool:
    if diet in ("anything", "non-veg"):
        return True
    if diet == "egg":
        return item["diet"] != "non-veg"
    return item["diet"] == "veg"

def travel_mins(item: dict, prefs: Preferences) -> int:
    if prefs.campus == "Anywhere" or prefs.campus == item["zone"]:
        return item["timeMins"]
    return item["timeMins"] + 8

def substance(item: dict) -> float:
    serves = item.get("serves") or 1
    return item["calories"] / 80 + item["protein"] / 3 + serves * 4

def decorate(item: dict, prefs: Preferences, offers: list[dict]) -> dict:
    quote = quote_item(item, offers, prefs.campus)
    minutes = travel_mins(item, prefs)
    value = substance(item) / max(quote["estimatedTotal"], 1)
    score = value * 100
    if item["spice"] == prefs.spice:
        score += 4
    if prefs.spice == "mild" and item["spice"] == "hot":
        score -= 8
    if "quick" in prefs.priorities:
        score += 8 if minutes <= 15 else 6 if minutes <= 22 else -4
    if "light" in prefs.priorities:
        score += 6 if item["calories"] <= 400 else -4
    if "protein" in prefs.priorities:
        score += min(8, item["protein"] / 8)
    if prefs.campus != "Anywhere" and item["zone"] == prefs.campus:
        score += 3
    over = max(0, quote["estimatedTotal"] - prefs.budget)
    bits = []
    if item["price"] <= prefs.budget and over > 0:
        bits.append("menu price fits, payable does not")
    elif over == 0:
        bits.append(f"₹{prefs.budget - quote['estimatedTotal']:g} under the ceiling")
    else:
        bits.append(f"₹{over:g} over after fees")
    coupon = quote["coupon"]
    if coupon and quote["couponDiscount"] > 0:
        bits.append(f"{coupon.get('code') or coupon['label']} cuts ₹{quote['couponDiscount']} off food")
    elif quote["couponState"] == "below-minimum" and quote["considered"]:
        bits.append(f"coupon waits for ₹{quote['considered']['minOrder']} food")
    if (item.get("serves") or 1) > 1:
        bits.append(f"about ₹{quote['perPerson']} a person")
    return {
        "item": item,
        "score": score,
        "minutes": minutes,
        "overBy": over,
        "why": " · ".join(list(dict.fromkeys(bits))[:3]),
        "quote": {
            "estimatedTotal": quote["estimatedTotal"],
            "itemSubtotal": quote["itemSubtotal"],
            "couponDiscount": quote["couponDiscount"],
            "couponState": quote["couponState"],
            "couponReason": quote["couponReason"],
            "delivery": quote["delivery"],
            "platformFee": quote["platformFee"],
            "packaging": quote["packaging"],
            "tax": quote["tax"],
            "savings": quote["savings"],
            "perPerson": quote["perPerson"],
            "estimated": True,
            "complete": False,
        },
    }

def build_board(items: list[dict], prefs: Preferences, offers: list[dict] | None = None) -> dict:
    offers = offers or []
    pool = []
    for item in items:
        if not diet_ok(prefs.diet, item):
            continue
        if prefs.cuisines and item["cuisine"] not in prefs.cuisines:
            continue
        if prefs.mealTime not in item["mealTimes"]:
            continue
        pool.append(decorate(item, prefs, offers))
    pool.sort(key=lambda row: (-row["score"], row["quote"]["estimatedTotal"]))
    picks = [row for row in pool if row["overBy"] == 0]
    stretch = [row for row in pool if 0 < row["overBy"] <= 50][:3]
    closest = None
    if not picks and pool:
        closest = sorted(pool, key=lambda row: row["quote"]["estimatedTotal"])[0]
    return {"picks": picks, "stretch": stretch, "closest": closest, "rows": pool}


def answer_from_board(message: str, prefs: Preferences, board: dict) -> str:
    picks = list(board["picks"])
    if not picks:
        near = board["closest"]
        if not near:
            return "Nothing on the demo board matches that diet."
        item = near["item"]
        total = near["quote"]["estimatedTotal"]
        return (
            f"Nothing stays inside ₹{prefs.budget:g} once illustrative fees are added. "
            f"Closest is {item['name']} at {item['restaurant']}: menu ₹{item['price']:g}, est. payable ₹{total:g}."
        )
    q = message.lower()
    working = picks
    if any(word in q for word in ("coupon", "offer", "deal", "cheap", "lowest", "final")):
        working = sorted(working, key=lambda row: row["quote"]["estimatedTotal"])
    elif "protein" in q:
        working = sorted(working, key=lambda row: row["item"]["protein"], reverse=True)
    elif any(word in q for word in ("fast", "quick", "time")):
        working = sorted(working, key=lambda row: row["minutes"])
    elif any(word in q for word in ("two", "group", "three")):
        shared = [row for row in working if (row["item"].get("serves") or 1) >= 2]
        if not shared:
            return (
                f"No illustrated combo for two or more lands inside ₹{prefs.budget:g} after fees."
            )
        working = sorted(shared, key=lambda row: row["quote"]["perPerson"])
    top = working[0]
    item = top["item"]
    quote = top["quote"]
    coupon = quote["couponReason"]
    return (
        f"{item['name']} from {item['restaurant']}: menu ₹{item['price']:g}, "
        f"est. payable ₹{quote['estimatedTotal']:g}. {coupon} {top['why']}. "
        "Figures are estimates on illustrative demo data, not a Swiggy bill."
    )


SLOT_SHARE = {"breakfast": 0.20, "lunch": 0.35, "snacks": 0.12, "dinner": 0.33}


def build_plan(items: list[dict], req, offers: list[dict] | None = None) -> dict:
    offers = offers or []
    slots = req.slots or ["breakfast", "lunch", "snacks", "dinner"]
    total_weight = sum(SLOT_SHARE.get(slot, 0.25) for slot in slots)
    remaining = req.totalBudget
    used_ids: set[str] = set()
    plan = []
    for index, slot in enumerate(slots):
        slots_left = len(slots) - index
        share = SLOT_SHARE.get(slot, 0.25) / total_weight
        slot_budget = remaining if slots_left == 1 else min(remaining, round(req.totalBudget * share))
        slot_prefs = Preferences(
            budget=max(slot_budget, 1),
            mealTime=slot,
            diet=req.diet,
            cuisines=req.cuisines,
            spice=req.spice,
            priorities=req.priorities,
            campus=req.campus,
        )
        fresh = [item for item in items if item["id"] not in used_ids]
        board = build_board(fresh or items, slot_prefs, offers)
        chosen = board["picks"][0] if board["picks"] else None
        if not chosen:
            fallback = slot_prefs.model_copy(update={"budget": max(remaining, 1)})
            board = build_board(fresh or items, fallback, offers)
            chosen = board["picks"][0] if board["picks"] else None
        if chosen:
            used_ids.add(chosen["item"]["id"])
            remaining = round(remaining - chosen["quote"]["estimatedTotal"], 2)
            plan.append({
                "slot": slot,
                "item": chosen["item"],
                "minutes": chosen["minutes"],
                "why": chosen["why"],
                "quote": chosen["quote"],
            })
    total_cost = round(sum(slot["quote"]["estimatedTotal"] for slot in plan), 2)
    return {
        "totalBudget": req.totalBudget,
        "totalCost": total_cost,
        "savings": round(req.totalBudget - total_cost, 2),
        "totalCalories": sum(slot["item"]["calories"] for slot in plan),
        "totalProtein": sum(slot["item"]["protein"] for slot in plan),
        "slots": plan,
        "note": "totalCost is an estimated payable, not a Swiggy checkout.",
    }

