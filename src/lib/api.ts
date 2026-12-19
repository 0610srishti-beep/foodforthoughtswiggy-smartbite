import { askSmartBite } from "@/lib/smartbite-ai";
import { answerFromMenu, boardForQuestion } from "@/lib/answers";
import { rankMeals, type DealRow } from "@/lib/recommend";
import type { Preferences } from "@/lib/types";

/**
 * Optional FastAPI origin. Unset in this app, which ranks on device.
 * POST {origin}/recommend  body: Preferences -> { summary, picks, stretch, closest }
 * POST {origin}/ask        body: { message, prefs, menu } -> { reply }
 * Live Swiggy is a separate adapter in swiggy.ts. It is not this API.
 */

export type MealBrief = {
  name: string;
  restaurant: string;
  menuPrice: number;
  estimatedTotal: number;
  perPerson: number;
  serves: number;
  coupon: string;
  couponNote: string;
  delivery: number;
  fees: number;
  diet: string;
  cuisine: string;
  spice: string;
  protein: number;
  minutes: number;
  why: string;
};

export function toBrief(row: DealRow): MealBrief {
  const coupon = row.quote.coupon;
  return {
    name: row.item.name,
    restaurant: row.item.restaurant,
    menuPrice: row.item.price,
    estimatedTotal: row.quote.estimatedTotal,
    perPerson: row.quote.perPerson,
    serves: row.item.serves,
    coupon: coupon ? (coupon.code ?? coupon.label) : "",
    couponNote: row.quote.couponReason,
    delivery: row.quote.delivery,
    fees: row.quote.platformFee + row.quote.packaging + row.quote.tax,
    diet: row.item.diet,
    cuisine: row.item.cuisine,
    spice: row.item.spice,
    protein: row.item.protein,
    minutes: row.minutes,
    why: row.why,
  };
}

function apiOrigin() {
  const env = import.meta.env as Record<string, string | boolean | undefined>;
  const value = env.VITE_SMARTBITE_API;
  return typeof value === "string" && value.length > 0 ? value.replace(/\/$/, "") : null;
}

async function postJson(path: string, body: unknown) {
  const origin = apiOrigin();
  if (!origin) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25000);
  try {
    const res = await fetch(`${origin}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    return (await res.json()) as unknown;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function askBoard(input: {
  message: string;
  prefs: Preferences | null;
  history: { role: "user" | "assistant"; text: string }[];
}) {
  const read = boardForQuestion(input.message, input.prefs);
  const menu = [...read.board.picks, ...read.board.stretch].slice(0, 8).map(toBrief);
  const remote = await postJson("/ask", {
    message: input.message,
    prefs: read.prefs,
    menu,
  });
  if (remote && typeof remote === "object" && "reply" in remote) {
    const reply = (remote as { reply?: unknown }).reply;
    if (typeof reply === "string" && reply.trim()) {
      return { text: reply.trim(), from: "api" as const, note: read.note };
    }
  }
  try {
    const result = await askSmartBite({
      data: {
        message: input.message,
        plan: { ...read.prefs, assumed: read.assumed },
        picks: menu,
        history: input.history,
      },
    });
    if (result.ok) return { text: result.text, from: "assistant" as const, note: read.note };
  } catch {
    /* ranked answer below */
  }
  const text = answerFromMenu(input.message, read.prefs, read.board);
  return { text, from: "menu" as const, note: read.note };
}

export function boardFor(prefs: Preferences) {
  return rankMeals(prefs);
}
