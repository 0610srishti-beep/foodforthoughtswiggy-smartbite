import { rankMeals, type Board, type DealRow } from "@/lib/recommend";
import {
  CUISINES,
  DEFAULT_PREFS,
  type Cuisine,
  type Preferences,
} from "@/lib/types";
import { rupee } from "@/lib/utils";

function extractBudget(message: string) {
  const patterns = [
    /(?:₹|rs\.?|inr)\s*(\d+(?:\.\d+)?)/i,
    /\b(?:under|below|less than|within|up to|upto|budget(?: of)?)\s*(?:₹|rs\.?|inr)?\s*(\d+(?:\.\d+)?)/i,
    /\b(\d+(?:\.\d+)?)\s*(?:rupees?|rs\.?)\b/i,
  ];
  for (const pattern of patterns) {
    const match = message.match(pattern);
    if (match?.[1]) return Math.round(Number(match[1]));
  }
  return null;
}

export function interpretQuestion(message: string, base: Preferences) {
  const q = message.toLowerCase();
  const next: Preferences = { ...base, cuisines: [...base.cuisines], priorities: [...base.priorities] };
  const notes: string[] = [];
  const budget = extractBudget(message);
  if (budget && budget > 0 && budget <= 5000) {
    next.budget = budget;
    notes.push(`used a ₹${budget} ceiling for this answer`);
  }
  if (/\bnon[- ]?veg\b|\bchicken\b|\bmutton\b|\bfish\b/.test(q)) next.diet = "non-veg";
  else if (/\begg\b/.test(q)) next.diet = "egg";
  else if (/\banything\b|\bno preference\b|\beither\b/.test(q)) next.diet = "anything";
  else if (/\bveg\b|\bvegetarian\b/.test(q)) next.diet = "veg";
  if (/\bhot\b|\bspicy\b|\bteekha\b|\bfiery\b/.test(q)) next.spice = "hot";
  else if (/\bmild\b|\bnot spicy\b|\bless spicy\b/.test(q)) next.spice = "mild";
  if (/\bbreakfast\b|\bmorning\b/.test(q)) next.mealTime = "breakfast";
  else if (/\blunch\b/.test(q)) next.mealTime = "lunch";
  else if (/\bsnack\b|\bevening\b/.test(q)) next.mealTime = "snacks";
  else if (/\bdinner\b|\bnight\b/.test(q)) next.mealTime = "dinner";
  const cuisineHits = CUISINES.filter((cuisine) => q.includes(cuisine.toLowerCase()));
  if (cuisineHits.length > 0) next.cuisines = cuisineHits as Cuisine[];
  if (/\bfilling\b|\bhungry\b|\bheavy\b/.test(q) && !next.priorities.includes("filling")) {
    next.priorities = [...next.priorities, "filling"];
  }
  if (/\bprotein\b/.test(q) && !next.priorities.includes("protein")) {
    next.priorities = [...next.priorities, "protein"];
  }
  if (/\bfast\b|\bquick\b/.test(q) && !next.priorities.includes("quick")) {
    next.priorities = [...next.priorities, "quick"];
  }
  return { prefs: next, note: notes.length > 0 ? notes.join(". ") : null, group: /\bfor two\b|\btwo people\b|\bfor 2\b|\bgroup\b|\bthree\b|\bfor 3\b/.test(q) };
}

function plate(row: DealRow) {
  const coupon = row.quote.coupon
    ? row.quote.coupon.code
      ? `${row.quote.coupon.code} (${row.quote.coupon.label})`
      : row.quote.coupon.label
    : row.quote.couponState === "below-minimum" && row.quote.considered
      ? `${row.quote.considered.code ?? row.quote.considered.label} does not apply: ${row.quote.couponReason}`
      : "no demo coupon applies";
  return `${row.item.name} from ${row.item.restaurant}: menu ${rupee(row.item.price)}, est. payable ${rupee(row.quote.estimatedTotal)} for ${row.item.serves}. Coupon: ${coupon}.`;
}

export function answerFromMenu(message: string, prefs: Preferences, board: Board) {
  const q = message.toLowerCase();
  const pool = board.rows;
  const picks = board.picks.length > 0 ? board.picks : [];
  if (pool.length === 0) {
    return "Nothing on the demo board matches that diet, meal and cuisine. It is illustrative data, not a live Swiggy search.";
  }
  if (picks.length === 0) {
    const near = board.closest;
    if (!near) return "Nothing on the demo board matches that diet.";
    return `Nothing stays inside ${rupee(prefs.budget)} once illustrative delivery, platform fee, packaging and tax are added. Closest is ${near.item.name} at ${near.item.restaurant}: menu ${rupee(near.item.price)}, est. payable ${rupee(near.quote.estimatedTotal)}.`;
  }

  const bored = /mess|bored|different|something else/.test(q);
  let working = picks;
  if (bored) {
    const escaped = picks.filter((row) => row.item.restaurant !== "Mess & Co." && !/thali|khichdi|rajma/i.test(row.item.name));
    if (escaped.length > 0) working = escaped;
  }
  if (/\bfor two\b|\btwo people\b|\bfor 2\b|\bgroup\b|\bthree\b|\bfor 3\b/.test(q)) {
    const shared = working.filter((row) => row.item.serves >= 2);
    if (shared.length === 0) {
      return `No illustrated combo for two or more lands inside ${rupee(prefs.budget)} after fees. I will not invent one. Try a higher ceiling or the Combos list.`;
    }
    working = [...shared].sort((a, b) => a.quote.perPerson - b.quote.perPerson);
  }
  if (/\bspicy\b|\bhot\b/.test(q)) {
    const hot = working.filter((row) => row.item.spice === "hot");
    if (hot.length > 0) working = hot;
  }
  if (/protein/.test(q)) {
    working = [...working].sort((a, b) => b.item.protein - a.item.protein);
  } else if (/fast|quick|time/.test(q)) {
    working = [...working].sort((a, b) => a.minutes - b.minutes);
  } else if (/coupon|offer|deal|cheap|lowest|save|final price/.test(q)) {
    working = [...working].sort((a, b) => a.quote.estimatedTotal - b.quote.estimatedTotal);
  }

  const top = working[0] ?? picks[0];
  if (!top) return "Set a budget and I will stay inside the estimated payable, not just the menu price.";

  if (/coupon|which offer|best offer/.test(q)) {
    const withCoupon = working.find((row) => row.quote.coupon);
    const pick = withCoupon ?? top;
    return `${plate(pick)} That is the lowest estimated payable I can defend from the demo board. Codes shown are fixtures, not redeemable Swiggy coupons. ${pick.quote.couponReason}`;
  }
  if (bored) {
    return `If the mess is the problem, skip the homestyle plates. ${plate(top)} ${top.why}. Still demo data, not a live menu.`;
  }
  return `${plate(top)} ${top.why}. Figures are estimates on illustrative demo data, not a Swiggy bill.`;
}

export function boardForQuestion(message: string, prefs: Preferences | null) {
  const base = prefs ?? DEFAULT_PREFS;
  const read = interpretQuestion(message, base);
  const board = rankMeals(read.prefs);
  return { ...read, board, assumed: !prefs };
}
