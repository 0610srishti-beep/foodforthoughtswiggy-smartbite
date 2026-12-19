import { createServerFn } from "@tanstack/react-start";

type Brief = {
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

type Plan = {
  budget: number;
  mealTime: string;
  diet: string;
  cuisines: string[];
  spice: string;
  priorities: string[];
  campus: string;
  assumed: boolean;
};

type AskTurn = { role: "user" | "assistant"; text: string };

function asString(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function asNumber(value: unknown, fallback: number) {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function asPlan(value: unknown): Plan {
  const raw = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  return {
    budget: Math.min(5000, Math.max(0, Math.round(asNumber(raw.budget, 149)))),
    mealTime: asString(raw.mealTime, 20) || "lunch",
    diet: asString(raw.diet, 20) || "veg",
    cuisines: Array.isArray(raw.cuisines) ? raw.cuisines.map((item) => asString(item, 40)).filter(Boolean).slice(0, 8) : [],
    spice: asString(raw.spice, 20) || "medium",
    priorities: Array.isArray(raw.priorities)
      ? raw.priorities.map((item) => asString(item, 20)).filter(Boolean).slice(0, 6)
      : [],
    campus: asString(raw.campus, 40) || "Anywhere",
    assumed: raw.assumed === true,
  };
}

function asBrief(value: unknown): Brief | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Record<string, unknown>;
  const name = asString(raw.name, 80);
  const restaurant = asString(raw.restaurant, 80);
  if (!name || !restaurant) return null;
  return {
    name,
    restaurant,
    menuPrice: asNumber(raw.menuPrice, 0),
    estimatedTotal: asNumber(raw.estimatedTotal, 0),
    perPerson: asNumber(raw.perPerson, 0),
    serves: asNumber(raw.serves, 1),
    coupon: asString(raw.coupon, 80),
    couponNote: asString(raw.couponNote, 220),
    delivery: asNumber(raw.delivery, 0),
    fees: asNumber(raw.fees, 0),
    diet: asString(raw.diet, 20),
    cuisine: asString(raw.cuisine, 40),
    spice: asString(raw.spice, 20),
    protein: asNumber(raw.protein, 0),
    minutes: asNumber(raw.minutes, 0),
    why: asString(raw.why, 180),
  };
}

function asTurns(value: unknown): AskTurn[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const raw = item as Record<string, unknown>;
      const role = raw.role === "assistant" ? "assistant" : raw.role === "user" ? "user" : null;
      const text = asString(raw.text, 500);
      if (!role || !text) return null;
      return { role, text };
    })
    .filter((item): item is AskTurn => item !== null)
    .slice(-6);
}

function textOf(content: unknown) {
  if (typeof content === "string") return content.trim();
  if (!Array.isArray(content)) return "";
  return content
    .map((part) => {
      if (typeof part === "string") return part;
      if (part && typeof part === "object" && "text" in part) return String((part as { text: unknown }).text);
      return "";
    })
    .join("")
    .trim();
}

async function complete(system: string, user: string, history: AskTurn[] = []) {
  const apiKey = process.env.XAI_API_KEY;
  if (!apiKey) return { ok: false as const, error: "Assistant is offline" };

  const messages = [
    { role: "system", content: system },
    ...history.map((turn) => ({ role: turn.role, content: turn.text })),
    { role: "user", content: user },
  ];

  try {
    const res = await fetch("https://api.x.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "grok-4.5",
        temperature: 0.3,
        max_tokens: 220,
        messages,
      }),
    });
    if (!res.ok) return { ok: false as const, error: "Assistant is offline" };
    const body = (await res.json()) as {
      choices?: { message?: { content?: unknown } }[];
    };
    const text = textOf(body.choices?.[0]?.message?.content);
    if (!text) return { ok: false as const, error: "Assistant is offline" };
    return { ok: true as const, text: text.slice(0, 700) };
  } catch {
    return { ok: false as const, error: "Assistant is offline" };
  }
}

const VOICE = `You are SmartBite, a student food-deal editor.
Plain sentences only. No markdown, no bullet lists, no emoji.
Recommend only dishes in MENU. Prices are Indian rupees.
estimatedTotal is the figure that matters. menuPrice is not the amount the student pays.
Never invent a dish, restaurant, coupon code, discount, rating, or fee.
If a coupon note says it does not apply, do not claim it does.
Say that totals are estimates on illustrative demo data, not a live Swiggy bill.
If nothing fits the budget, say so and name the closest dish from MENU.`;

export const askSmartBite = createServerFn({ method: "POST" })
  .validator((input: { message?: unknown; plan?: unknown; picks?: unknown; history?: unknown }) => ({
    message: asString(input?.message, 400),
    plan: asPlan(input?.plan),
    picks: Array.isArray(input?.picks) ? input.picks.map(asBrief).filter((item): item is Brief => item !== null).slice(0, 8) : [],
    history: asTurns(input?.history),
  }))
  .handler(async ({ data }) => {
    if (!data.message) return { ok: false as const, error: "Ask a question first." };
    return complete(
      `${VOICE}\nAnswer in under 80 words. If PLAN.assumed is true, mention you assumed a ₹149 veg lunch.`,
      `PLAN ${JSON.stringify(data.plan)}\nMENU ${JSON.stringify(data.picks)}\nQUESTION ${data.message}`,
      data.history,
    );
  });
