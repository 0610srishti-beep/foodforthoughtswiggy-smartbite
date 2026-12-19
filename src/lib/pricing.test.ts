import assert from "node:assert/strict";
import test from "node:test";
import { deliveryFee, quoteLines, type QuoteLine } from "./pricing.ts";
import type { Offer } from "./types.ts";

const roll: Offer = {
  id: "roll-flat25",
  restaurant: "The Hostel Roll",
  code: "DEMO-ROLL25",
  kind: "flat",
  flatOff: 25,
  percentOff: 0,
  maxDiscount: 25,
  minOrder: 99,
  freeDelivery: false,
  label: "₹25 off",
  detail: "Flat ₹25 off",
  restrictions: [],
};

const line: QuoteLine = {
  id: "veg-frankie",
  name: "Veg frankie",
  restaurant: "The Hostel Roll",
  zone: "Hostel Circle",
  menuPrice: 99,
  strikePrice: null,
  qty: 1,
  serves: 1,
};

test("frankie estimate includes the coupon and full fees", () => {
  const quote = quoteLines([line], [roll], "Anywhere");
  assert.equal(quote.couponDiscount, 25);
  assert.equal(quote.foodAfterDiscount, 74);
  assert.equal(quote.delivery, 29);
  assert.equal(quote.tax, 4);
  assert.equal(quote.estimatedTotal, 122);
  assert.equal(quote.complete, false);
});

test("same campus lowers illustrative delivery", () => {
  const quote = quoteLines([line], [roll], "Hostel Circle");
  assert.equal(quote.delivery, 17);
  assert.equal(quote.estimatedTotal, 110);
});

test("a coupon under its minimum is not applied", () => {
  const small = { ...line, menuPrice: 70 };
  const quote = quoteLines([small], [roll], "Anywhere");
  assert.equal(quote.couponState, "below-minimum");
  assert.equal(quote.couponDiscount, 0);
  assert.equal(quote.coupon, null);
  assert.match(quote.couponReason, /not applied/);
});

test("free delivery does not pretend the food was discounted", () => {
  const free: Offer = {
    ...roll,
    id: "free",
    restaurant: "Filter House",
    kind: "free-delivery",
    flatOff: 0,
    minOrder: 49,
    freeDelivery: true,
    code: "DEMO-NODEV",
  };
  const chai = { ...line, restaurant: "Filter House", zone: "Library Lawn", menuPrice: 69 };
  const quote = quoteLines([chai], [free], "Anywhere");
  assert.equal(quote.delivery, 0);
  assert.equal(quote.couponDiscount, 0);
  assert.equal(quote.estimatedTotal, 88);
});

test("other campus adds delivery instead of hiding it", () => {
  assert.equal(deliveryFee(70, "South Mess", "North Gate", false), 39);
});
