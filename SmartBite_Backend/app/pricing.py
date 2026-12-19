"""Illustrative fee model. Must match src/lib/pricing.ts. Not a Swiggy bill."""

FEE = {
    "platform": 6,
    "packaging": 9,
    "gst_percent": 5,
    "same_zone_discount": 12,
    "other_zone_extra": 10,
    "slabs": [(249, 0), (179, 16), (129, 22), (0, 29)],
}


def half_up(numerator: int) -> int:
    return (numerator + 50) // 100


def delivery_fee(food_after: int, campus: str, zone: str, free_delivery: bool) -> int:
    if free_delivery:
        return 0
    fee = 29
    for minimum, amount in FEE["slabs"]:
        if food_after >= minimum:
            fee = amount
            break
    if campus != "Anywhere":
        fee = max(0, fee - FEE["same_zone_discount"]) if campus == zone else fee + FEE["other_zone_extra"]
    return fee


def tax_on(food_after: int) -> int:
    return half_up(FEE["gst_percent"] * (food_after + FEE["packaging"]))


def evaluate_coupon(offer: dict | None, food_subtotal: int) -> dict:
    if not offer:
        return {"discount": 0, "free": False, "state": "none", "reason": "No demo coupon selected.", "offer": None}
    if food_subtotal < offer["minOrder"]:
        short = offer["minOrder"] - food_subtotal
        name = offer.get("code") or offer["label"]
        return {
            "discount": 0,
            "free": False,
            "state": "below-minimum",
            "reason": f"{name} needs ₹{offer['minOrder']} of food. This order is ₹{food_subtotal}, short by ₹{short}. It is not applied.",
            "offer": offer,
        }
    if offer["kind"] == "free-delivery":
        name = offer.get("code") or offer["label"]
        return {
            "discount": 0,
            "free": True,
            "state": "applied",
            "reason": f"{name} waives illustrative delivery. Fees other than delivery still apply.",
            "offer": offer,
        }
    discount = 0
    if offer["kind"] == "flat":
        discount = min(offer["flatOff"], food_subtotal)
    if offer["kind"] == "percent":
        raw = half_up(offer["percentOff"] * food_subtotal)
        cap = offer["maxDiscount"] if offer["maxDiscount"] is not None else raw
        discount = min(raw, cap, food_subtotal)
    name = offer.get("code") or offer["label"]
    return {
        "discount": discount,
        "free": False,
        "state": "applied",
        "reason": f"{name} takes ₹{discount} off food. Minimum ₹{offer['minOrder']} is met. Fees are still added.",
        "offer": offer,
    }


def _finish(item_subtotal: int, strike_subtotal: int, campus: str, zone: str, serves: int, applied: dict) -> dict:
    food_after = max(0, item_subtotal - applied["discount"])
    delivery = delivery_fee(food_after, campus, zone, applied["free"])
    tax = tax_on(food_after)
    total = food_after + delivery + FEE["platform"] + FEE["packaging"] + tax
    baseline_tax = tax_on(strike_subtotal)
    baseline_delivery = delivery_fee(strike_subtotal, campus, zone, False)
    baseline = strike_subtotal + baseline_delivery + FEE["platform"] + FEE["packaging"] + baseline_tax
    portions = max(1, serves)
    offer = applied["offer"] if applied["state"] == "applied" else None
    return {
        "itemSubtotal": item_subtotal,
        "strikeSubtotal": strike_subtotal,
        "coupon": offer,
        "considered": applied["offer"],
        "couponDiscount": applied["discount"],
        "couponState": applied["state"],
        "couponReason": applied["reason"],
        "foodAfterDiscount": food_after,
        "delivery": delivery,
        "platformFee": FEE["platform"],
        "packaging": FEE["packaging"],
        "tax": tax,
        "estimatedTotal": total,
        "savings": max(0, baseline - total),
        "serves": portions,
        "perPerson": max(1, round(total / portions)),
        "estimated": True,
        "complete": False,
    }


def quote_item(item: dict, offers: list[dict], campus: str, coupon_id: str | None = None) -> dict:
    subtotal = int(item["price"])
    strike = int(item["originalPrice"]) if item.get("originalPrice") and item["originalPrice"] > item["price"] else subtotal
    pool = [offer for offer in offers if offer["restaurant"] == item["restaurant"]]
    serves = int(item.get("serves") or 1)
    zone = item["zone"]
    if coupon_id:
        chosen = next((offer for offer in pool if offer["id"] == coupon_id), None)
        applied = evaluate_coupon(chosen, subtotal) if chosen else {
            "discount": 0, "free": False, "state": "unavailable",
            "reason": "That demo coupon does not belong to this restaurant.", "offer": None,
        }
        return _finish(subtotal, strike, campus, zone, serves, applied)
    quotes = []
    for offer in [None, *pool]:
        applied = evaluate_coupon(offer, subtotal)
        quotes.append(_finish(subtotal, strike, campus, zone, serves, applied))
    quotes.sort(key=lambda row: (row["estimatedTotal"], -row["couponDiscount"]))
    best = quotes[0]
    if best["couponState"] == "applied" or not pool:
        return best
    near = sorted(pool, key=lambda offer: offer["minOrder"])[0]
    missed = evaluate_coupon(near, subtotal)
    return _finish(subtotal, strike, campus, zone, serves, missed)
