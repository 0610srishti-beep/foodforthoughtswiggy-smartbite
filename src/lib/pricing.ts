import type { Campus, Offer } from "@/lib/types";

/**
 * Illustrative campus fee model. These are NOT Swiggy's fees.
 * A live cart total from get_food_cart.to_pay replaces this when connected.
 * Slabs are checked against food after the demo coupon, before fees.
 */
export const FEE = {
  platformFee: 6,
  packagingFee: 9,
  gstPercent: 5,
  sameZoneDiscount: 12,
  otherZoneExtra: 10,
  slabs: [
    { minFood: 249, delivery: 0 },
    { minFood: 179, delivery: 16 },
    { minFood: 129, delivery: 22 },
    { minFood: 0, delivery: 29 },
  ],
} as const;

export const PRICE_DISCLAIMER =
  "Estimated total. Delivery, platform fee, packaging and tax are illustrative, not a Swiggy checkout. Menu price alone is not what you pay.";

export type QuoteLine = {
  id: string;
  name: string;
  restaurant: string;
  zone: string;
  menuPrice: number;
  strikePrice: number | null;
  qty: number;
  serves: number;
};

export type CouponState = "applied" | "below-minimum" | "none" | "unavailable";

export type Quote = {
  itemSubtotal: number;
  strikeSubtotal: number;
  coupon: Offer | null;
  considered: Offer | null;
  couponDiscount: number;
  couponState: CouponState;
  couponReason: string;
  foodAfterDiscount: number;
  delivery: number;
  deliveryWithoutOffer: number;
  platformFee: number;
  packaging: number;
  tax: number;
  estimatedTotal: number;
  savings: number;
  serves: number;
  perPerson: number;
  estimated: true;
  complete: false;
  disclaimer: string;
};

export function halfUp(numerator: number) {
  return Math.floor((numerator + 50) / 100);
}

export function deliveryFee(foodAfter: number, campus: Campus, zone: string, freeDelivery: boolean) {
  if (freeDelivery) return 0;
  const slab = FEE.slabs.find((row) => foodAfter >= row.minFood) ?? FEE.slabs[FEE.slabs.length - 1];
  let fee: number = slab?.delivery ?? 29;
  if (campus !== "Anywhere") {
    fee = campus === zone ? Math.max(0, fee - FEE.sameZoneDiscount) : fee + FEE.otherZoneExtra;
  }
  return fee;
}

export function taxOn(foodAfter: number) {
  return halfUp(FEE.gstPercent * (foodAfter + FEE.packagingFee));
}

function eligibleFood(lines: QuoteLine[]) {
  return lines.reduce((sum, line) => sum + line.menuPrice * line.qty, 0);
}

function strikeFood(lines: QuoteLine[]) {
  return lines.reduce((sum, line) => {
    const strike = line.strikePrice && line.strikePrice > line.menuPrice ? line.strikePrice : line.menuPrice;
    return sum + strike * line.qty;
  }, 0);
}

export function evaluateCoupon(offer: Offer | null, foodSubtotal: number): {
  discount: number;
  freeDelivery: boolean;
  state: CouponState;
  reason: string;
} {
  if (!offer) {
    return {
      discount: 0,
      freeDelivery: false,
      state: "none",
      reason: "No demo coupon selected.",
    };
  }
  if (foodSubtotal < offer.minOrder) {
    const short = offer.minOrder - foodSubtotal;
    const name = offer.code ?? offer.label;
    return {
      discount: 0,
      freeDelivery: false,
      state: "below-minimum",
      reason: `${name} needs ₹${offer.minOrder} of food. This order is ₹${foodSubtotal}, short by ₹${short}. It is not applied.`,
    };
  }
  if (offer.kind === "free-delivery") {
    return {
      discount: 0,
      freeDelivery: true,
      state: "applied",
      reason: offer.code
        ? `${offer.code} waives illustrative delivery. It does not cut the food price. ${offer.detail}`
        : `${offer.label} waives illustrative delivery. No code is attached. ${offer.detail}`,
    };
  }
  let discount = 0;
  if (offer.kind === "flat") discount = Math.min(offer.flatOff, foodSubtotal);
  if (offer.kind === "percent") {
    const raw = halfUp(offer.percentOff * foodSubtotal);
    discount = Math.min(raw, offer.maxDiscount ?? raw, foodSubtotal);
  }
  const name = offer.code ?? offer.label;
  const cap = offer.maxDiscount != null && offer.kind === "percent" ? ` Cap ₹${offer.maxDiscount}.` : "";
  return {
    discount,
    freeDelivery: false,
    state: "applied",
    reason: `${name} takes ₹${discount} off food.${cap} Minimum ₹${offer.minOrder} is met. Fees are still added.`,
  };
}

function finish(
  lines: QuoteLine[],
  offer: Offer | null,
  campus: Campus,
  zone: string,
  applied: ReturnType<typeof evaluateCoupon>,
): Quote {
  const itemSubtotal = eligibleFood(lines);
  const strikeSubtotal = strikeFood(lines);
  const foodAfterDiscount = Math.max(0, itemSubtotal - applied.discount);
  const delivery = deliveryFee(foodAfterDiscount, campus, zone, applied.freeDelivery);
  const deliveryWithoutOffer = deliveryFee(foodAfterDiscount, campus, zone, false);
  const tax = taxOn(foodAfterDiscount);
  const estimatedTotal = foodAfterDiscount + delivery + FEE.platformFee + FEE.packagingFee + tax;
  const baselineTax = taxOn(strikeSubtotal);
  const baselineDelivery = deliveryFee(strikeSubtotal, campus, zone, false);
  const baseline = strikeSubtotal + baselineDelivery + FEE.platformFee + FEE.packagingFee + baselineTax;
  const serves = Math.max(
    1,
    lines.reduce((sum, line) => sum + line.serves * line.qty, 0),
  );
  return {
    itemSubtotal,
    strikeSubtotal,
    coupon: applied.state === "applied" ? offer : null,
    considered: offer,
    couponDiscount: applied.discount,
    couponState: applied.state,
    couponReason: applied.reason,
    foodAfterDiscount,
    delivery,
    deliveryWithoutOffer,
    platformFee: FEE.platformFee,
    packaging: FEE.packagingFee,
    tax,
    estimatedTotal,
    savings: Math.max(0, baseline - estimatedTotal),
    serves,
    perPerson: Math.max(1, Math.round(estimatedTotal / serves)),
    estimated: true,
    complete: false,
    disclaimer: PRICE_DISCLAIMER,
  };
}

export function quoteLines(lines: QuoteLine[], offers: Offer[], campus: Campus, couponId?: string | null): Quote {
  if (lines.length === 0) {
    return finish([], null, campus, "Anywhere", evaluateCoupon(null, 0));
  }
  const restaurant = lines[0]?.restaurant ?? "";
  const zone = lines[0]?.zone ?? "Anywhere";
  const mixed = lines.some((line) => line.restaurant !== restaurant);
  const subtotal = eligibleFood(lines);
  if (mixed) {
    return finish(lines, null, campus, zone, {
      discount: 0,
      freeDelivery: false,
      state: "unavailable",
      reason: "A Swiggy-style cart is one restaurant. Clear it before mixing kitchens.",
    });
  }
  const pool = offers.filter((offer) => offer.restaurant === restaurant);
  if (couponId) {
    const chosen = pool.find((offer) => offer.id === couponId) ?? null;
    if (!chosen) {
      return finish(lines, null, campus, zone, {
        discount: 0,
        freeDelivery: false,
        state: "unavailable",
        reason: "That demo coupon does not belong to this restaurant.",
      });
    }
    return finish(lines, chosen, campus, zone, evaluateCoupon(chosen, subtotal));
  }
  const auto = [null, ...pool].map((offer) => {
    const result = evaluateCoupon(offer, subtotal);
    const quote = finish(lines, offer, campus, zone, result);
    return quote;
  });
  auto.sort((a, b) => a.estimatedTotal - b.estimatedTotal || b.couponDiscount - a.couponDiscount);
  const best = auto[0];
  if (!best) return finish(lines, null, campus, zone, evaluateCoupon(null, subtotal));
  if (best.couponState === "applied" || pool.length === 0) return best;
  const near = [...pool].sort((a, b) => a.minOrder - b.minOrder)[0];
  if (!near) return best;
  const missed = evaluateCoupon(near, subtotal);
  return finish(lines, near, campus, zone, missed.state === "applied" ? missed : { ...missed, discount: 0, freeDelivery: false });
}

export function lineFromItem(item: {
  id: string;
  name: string;
  restaurant: string;
  zone: string;
  price: number;
  originalPrice: number | null;
  serves: number;
}, qty = 1): QuoteLine {
  return {
    id: item.id,
    name: item.name,
    restaurant: item.restaurant,
    zone: item.zone,
    menuPrice: item.price,
    strikePrice: item.originalPrice,
    qty,
    serves: item.serves,
  };
}
