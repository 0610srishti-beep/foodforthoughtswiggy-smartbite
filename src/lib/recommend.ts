import { MENU, OFFERS } from "@/lib/catalog";
import { lineFromItem, quoteLines, type Quote } from "@/lib/pricing";
import type { DealCategory, Diet, MenuItem, Preferences } from "@/lib/types";

export type DealRow = {
  item: MenuItem;
  quote: Quote;
  score: number;
  value: number;
  why: string;
  minutes: number;
  overBy: number;
};

export type Board = {
  picks: DealRow[];
  stretch: DealRow[];
  closest: DealRow | null;
  rows: DealRow[];
};

function dietOk(diet: Diet, item: MenuItem) {
  if (diet === "anything" || diet === "non-veg") return true;
  if (diet === "egg") return item.diet !== "non-veg";
  return item.diet === "veg";
}

export function travelMins(item: MenuItem, prefs: Preferences) {
  if (prefs.campus === "Anywhere" || prefs.campus === item.zone) return item.timeMins;
  return item.timeMins + 8;
}

function substance(item: MenuItem) {
  return item.calories / 80 + item.protein / 3 + item.serves * 4;
}

function whyFor(row: Omit<DealRow, "why">, prefs: Preferences) {
  const bits: string[] = [];
  if (row.item.price <= prefs.budget && row.overBy > 0) {
    bits.push("menu price fits, payable does not");
  } else if (row.overBy === 0) {
    bits.push(`₹${prefs.budget - row.quote.estimatedTotal} under the ceiling`);
  } else {
    bits.push(`₹${row.overBy} over after fees`);
  }
  if (row.quote.coupon && row.quote.couponDiscount > 0) {
    bits.push(`${row.quote.coupon.code ?? row.quote.coupon.label} cuts ₹${row.quote.couponDiscount} off food`);
  } else if (row.quote.coupon?.freeDelivery) {
    bits.push("demo free delivery is on");
  } else if (row.quote.couponState === "below-minimum" && row.quote.considered) {
    bits.push(`coupon waits for ₹${row.quote.considered.minOrder} food`);
  }
  if (row.item.serves > 1) bits.push(`about ₹${row.quote.perPerson} a person`);
  if (prefs.priorities.includes("filling") && row.item.calories >= 550) bits.push("built as a filling plate");
  if (prefs.priorities.includes("quick")) bits.push(`about ${row.minutes} min`);
  return [...new Set(bits)].slice(0, 3).join(" · ");
}

export function rowFor(item: MenuItem, prefs: Preferences, couponId?: string | null): DealRow {
  const quote = quoteLines([lineFromItem(item)], OFFERS, prefs.campus, couponId);
  const minutes = travelMins(item, prefs);
  const value = substance(item) / Math.max(quote.estimatedTotal, 1);
  let score = value * 100;
  if (item.spice === prefs.spice) score += 4;
  if (prefs.spice === "mild" && item.spice === "hot") score -= 8;
  if (prefs.priorities.includes("quick")) score += minutes <= 15 ? 8 : minutes <= 22 ? 3 : -4;
  if (prefs.priorities.includes("light")) score += item.calories <= 400 ? 6 : -4;
  if (prefs.priorities.includes("protein")) score += Math.min(8, item.protein / 8);
  if (prefs.campus !== "Anywhere" && item.zone === prefs.campus) score += 3;
  const overBy = Math.max(0, quote.estimatedTotal - prefs.budget);
  const draft = { item, quote, score, value, why: "", minutes, overBy };
  return { ...draft, why: whyFor(draft, prefs) };
}

export function matchMeals(prefs: Preferences, couponId?: string | null) {
  return MENU.filter((item) => dietOk(prefs.diet, item))
    .filter((item) => prefs.cuisines.length === 0 || prefs.cuisines.includes(item.cuisine))
    .filter((item) => item.mealTimes.includes(prefs.mealTime))
    .map((item) => rowFor(item, prefs, couponId));
}

function byValue(a: DealRow, b: DealRow) {
  return b.score - a.score || a.quote.estimatedTotal - b.quote.estimatedTotal;
}

export function rankMeals(prefs: Preferences): Board {
  const rows = matchMeals(prefs).sort(byValue);
  const picks = rows.filter((row) => row.overBy === 0);
  const stretch = rows.filter((row) => row.overBy > 0 && row.overBy <= 50).slice(0, 3);
  const closest = picks.length === 0
    ? [...rows].sort((a, b) => a.quote.estimatedTotal - b.quote.estimatedTotal)[0] ?? null
    : null;
  return { picks, stretch, closest, rows };
}

export function categoryRows(rows: DealRow[], category: DealCategory) {
  if (category === "best") {
    const deals = rows.filter(
      (row) => row.quote.considered !== null || (row.item.originalPrice ?? 0) > row.item.price,
    );
    const inside = deals.filter((row) => row.overBy === 0);
    if (inside.length > 0) return inside;
    return [...deals].sort((a, b) => a.overBy - b.overBy).slice(0, 6);
  }
  if (category === "value") return rows.filter((row) => row.overBy === 0);
  if (category === "under99") return rows.filter((row) => row.quote.estimatedTotal <= 99);
  if (category === "under149") return rows.filter((row) => row.quote.estimatedTotal <= 149);
  if (category === "flat") return rows.filter((row) => row.quote.considered?.kind === "flat");
  if (category === "percent") return rows.filter((row) => row.quote.considered?.kind === "percent");
  if (category === "combos") return rows.filter((row) => row.item.serves >= 2);
  return rows;
}

export function sortRows(
  rows: DealRow[],
  sort: "value" | "payable" | "savings" | "rating" | "fast",
) {
  const copy = [...rows];
  if (sort === "payable") copy.sort((a, b) => a.quote.estimatedTotal - b.quote.estimatedTotal);
  else if (sort === "savings") {
    copy.sort((a, b) => b.quote.savings - a.quote.savings || a.quote.estimatedTotal - b.quote.estimatedTotal);
  } else if (sort === "rating") copy.sort((a, b) => b.item.rating - a.item.rating || a.quote.estimatedTotal - b.quote.estimatedTotal);
  else if (sort === "fast") copy.sort((a, b) => a.minutes - b.minutes || a.quote.estimatedTotal - b.quote.estimatedTotal);
  else copy.sort(byValue);
  return copy;
}

export const CATEGORY_LABEL: Record<DealCategory, string> = {
  best: "Best deals",
  under99: "Under ₹99",
  under149: "Under ₹149",
  flat: "Flat discounts",
  percent: "Percentage off",
  combos: "Combos & groups",
  value: "Best value",
};
