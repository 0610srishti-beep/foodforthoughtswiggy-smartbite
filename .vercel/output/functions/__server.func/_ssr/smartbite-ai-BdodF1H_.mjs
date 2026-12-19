import { t as createServerRpc } from "./createServerRpc-BYs_ScYe.mjs";
import { t as createServerFn } from "./ssr.mjs";
// node_modules/.nitro/vite/services/ssr/assets/smartbite-ai-BdodF1H_.js
function asString(value, max) {
	return typeof value === "string" ? value.trim().slice(0, max) : "";
}
function asNumber(value, fallback) {
	return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}
function asPlan(value) {
	const raw = value && typeof value === "object" ? value : {};
	return {
		budget: Math.min(5e3, Math.max(0, Math.round(asNumber(raw.budget, 149)))),
		mealTime: asString(raw.mealTime, 20) || "lunch",
		diet: asString(raw.diet, 20) || "veg",
		cuisines: Array.isArray(raw.cuisines) ? raw.cuisines.map((item) => asString(item, 40)).filter(Boolean).slice(0, 8) : [],
		spice: asString(raw.spice, 20) || "medium",
		priorities: Array.isArray(raw.priorities) ? raw.priorities.map((item) => asString(item, 20)).filter(Boolean).slice(0, 6) : [],
		campus: asString(raw.campus, 40) || "Anywhere",
		assumed: raw.assumed === true
	};
}
function asBrief(value) {
	if (!value || typeof value !== "object") return null;
	const raw = value;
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
		why: asString(raw.why, 180)
	};
}
function asTurns(value) {
	if (!Array.isArray(value)) return [];
	return value.map((item) => {
		if (!item || typeof item !== "object") return null;
		const raw = item;
		const role = raw.role === "assistant" ? "assistant" : raw.role === "user" ? "user" : null;
		const text = asString(raw.text, 500);
		if (!role || !text) return null;
		return {
			role,
			text
		};
	}).filter((item) => item !== null).slice(-6);
}
function textOf(content) {
	if (typeof content === "string") return content.trim();
	if (!Array.isArray(content)) return "";
	return content.map((part) => {
		if (typeof part === "string") return part;
		if (part && typeof part === "object" && "text" in part) return String(part.text);
		return "";
	}).join("").trim();
}
async function complete(system, user, history = []) {
	const apiKey = process.env.XAI_API_KEY;
	if (!apiKey) return {
		ok: false,
		error: "Assistant is offline"
	};
	const messages = [
		{
			role: "system",
			content: system
		},
		...history.map((turn) => ({
			role: turn.role,
			content: turn.text
		})),
		{
			role: "user",
			content: user
		}
	];
	try {
		const res = await fetch("https://api.x.ai/v1/chat/completions", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${apiKey}`
			},
			body: JSON.stringify({
				model: "grok-4.5",
				temperature: .3,
				max_tokens: 220,
				messages
			})
		});
		if (!res.ok) return {
			ok: false,
			error: "Assistant is offline"
		};
		const text = textOf((await res.json()).choices?.[0]?.message?.content);
		if (!text) return {
			ok: false,
			error: "Assistant is offline"
		};
		return {
			ok: true,
			text: text.slice(0, 700)
		};
	} catch {
		return {
			ok: false,
			error: "Assistant is offline"
		};
	}
}
var VOICE = `You are SmartBite, a student food-deal editor.
Plain sentences only. No markdown, no bullet lists, no emoji.
Recommend only dishes in MENU. Prices are Indian rupees.
estimatedTotal is the figure that matters. menuPrice is not the amount the student pays.
Never invent a dish, restaurant, coupon code, discount, rating, or fee.
If a coupon note says it does not apply, do not claim it does.
Say that totals are estimates on illustrative demo data, not a live Swiggy bill.
If nothing fits the budget, say so and name the closest dish from MENU.`;
var askSmartBite_createServerFn_handler = createServerRpc({
	id: "917829ce5241ec7716f892de45bf8779290efa86bfbe1b6a690af507e6ff37f3",
	name: "askSmartBite",
	filename: "src/lib/smartbite-ai.ts"
}, (opts) => askSmartBite.__executeServer(opts));
var askSmartBite = createServerFn({ method: "POST" }).validator((input) => ({
	message: asString(input?.message, 400),
	plan: asPlan(input?.plan),
	picks: Array.isArray(input?.picks) ? input.picks.map(asBrief).filter((item) => item !== null).slice(0, 8) : [],
	history: asTurns(input?.history)
})).handler(askSmartBite_createServerFn_handler, async ({ data }) => {
	if (!data.message) return {
		ok: false,
		error: "Ask a question first."
	};
	return complete(`${VOICE}\nAnswer in under 80 words. If PLAN.assumed is true, mention you assumed a ₹149 veg lunch.`, `PLAN ${JSON.stringify(data.plan)}\nMENU ${JSON.stringify(data.picks)}\nQUESTION ${data.message}`, data.history);
});
export { askSmartBite_createServerFn_handler };
