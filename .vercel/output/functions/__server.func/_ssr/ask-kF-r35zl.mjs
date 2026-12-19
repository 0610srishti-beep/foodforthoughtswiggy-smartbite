import { r as __toESM } from "../_runtime.mjs";
import { o as require_jsx_runtime, s as require_react } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { s as Send } from "../_libs/lucide-react.mjs";
import { c as DEFAULT_PREFS, h as createSsrRpc, i as useHydrated, l as DEMO_DISCLAIMER, m as useSmartBite, o as CUISINES, r as Route$2, w as rupee } from "./router-VEaQ2Nv3.mjs";
import { t as createServerFn } from "./ssr.mjs";
import { i as rankMeals } from "./recommend-BqFY3seo.mjs";
// node_modules/.nitro/vite/services/ssr/assets/ask-kF-r35zl.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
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
var askSmartBite = createServerFn({ method: "POST" }).validator((input) => ({
	message: asString(input?.message, 400),
	plan: asPlan(input?.plan),
	picks: Array.isArray(input?.picks) ? input.picks.map(asBrief).filter((item) => item !== null).slice(0, 8) : [],
	history: asTurns(input?.history)
})).handler(createSsrRpc("917829ce5241ec7716f892de45bf8779290efa86bfbe1b6a690af507e6ff37f3"));
function extractBudget(message) {
	for (const pattern of [
		/(?:₹|rs\.?|inr)\s*(\d+(?:\.\d+)?)/i,
		/\b(?:under|below|less than|within|up to|upto|budget(?: of)?)\s*(?:₹|rs\.?|inr)?\s*(\d+(?:\.\d+)?)/i,
		/\b(\d+(?:\.\d+)?)\s*(?:rupees?|rs\.?)\b/i
	]) {
		const match = message.match(pattern);
		if (match?.[1]) return Math.round(Number(match[1]));
	}
	return null;
}
function interpretQuestion(message, base) {
	const q = message.toLowerCase();
	const next = {
		...base,
		cuisines: [...base.cuisines],
		priorities: [...base.priorities]
	};
	const notes = [];
	const budget = extractBudget(message);
	if (budget && budget > 0 && budget <= 5e3) {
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
	if (cuisineHits.length > 0) next.cuisines = cuisineHits;
	if (/\bfilling\b|\bhungry\b|\bheavy\b/.test(q) && !next.priorities.includes("filling")) next.priorities = [...next.priorities, "filling"];
	if (/\bprotein\b/.test(q) && !next.priorities.includes("protein")) next.priorities = [...next.priorities, "protein"];
	if (/\bfast\b|\bquick\b/.test(q) && !next.priorities.includes("quick")) next.priorities = [...next.priorities, "quick"];
	return {
		prefs: next,
		note: notes.length > 0 ? notes.join(". ") : null,
		group: /\bfor two\b|\btwo people\b|\bfor 2\b|\bgroup\b|\bthree\b|\bfor 3\b/.test(q)
	};
}
function plate(row) {
	const coupon = row.quote.coupon ? row.quote.coupon.code ? `${row.quote.coupon.code} (${row.quote.coupon.label})` : row.quote.coupon.label : row.quote.couponState === "below-minimum" && row.quote.considered ? `${row.quote.considered.code ?? row.quote.considered.label} does not apply: ${row.quote.couponReason}` : "no demo coupon applies";
	return `${row.item.name} from ${row.item.restaurant}: menu ${rupee(row.item.price)}, est. payable ${rupee(row.quote.estimatedTotal)} for ${row.item.serves}. Coupon: ${coupon}.`;
}
function answerFromMenu(message, prefs, board) {
	const q = message.toLowerCase();
	const pool = board.rows;
	const picks = board.picks.length > 0 ? board.picks : [];
	if (pool.length === 0) return "Nothing on the demo board matches that diet, meal and cuisine. It is illustrative data, not a live Swiggy search.";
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
		if (shared.length === 0) return `No illustrated combo for two or more lands inside ${rupee(prefs.budget)} after fees. I will not invent one. Try a higher ceiling or the Combos list.`;
		working = [...shared].sort((a, b) => a.quote.perPerson - b.quote.perPerson);
	}
	if (/\bspicy\b|\bhot\b/.test(q)) {
		const hot = working.filter((row) => row.item.spice === "hot");
		if (hot.length > 0) working = hot;
	}
	if (/protein/.test(q)) working = [...working].sort((a, b) => b.item.protein - a.item.protein);
	else if (/fast|quick|time/.test(q)) working = [...working].sort((a, b) => a.minutes - b.minutes);
	else if (/coupon|offer|deal|cheap|lowest|save|final price/.test(q)) working = [...working].sort((a, b) => a.quote.estimatedTotal - b.quote.estimatedTotal);
	const top = working[0] ?? picks[0];
	if (!top) return "Set a budget and I will stay inside the estimated payable, not just the menu price.";
	if (/coupon|which offer|best offer/.test(q)) {
		const pick = working.find((row) => row.quote.coupon) ?? top;
		return `${plate(pick)} That is the lowest estimated payable I can defend from the demo board. Codes shown are fixtures, not redeemable Swiggy coupons. ${pick.quote.couponReason}`;
	}
	if (bored) return `If the mess is the problem, skip the homestyle plates. ${plate(top)} ${top.why}. Still demo data, not a live menu.`;
	return `${plate(top)} ${top.why}. Figures are estimates on illustrative demo data, not a Swiggy bill.`;
}
function boardForQuestion(message, prefs) {
	const read = interpretQuestion(message, prefs ?? DEFAULT_PREFS);
	const board = rankMeals(read.prefs);
	return {
		...read,
		board,
		assumed: !prefs
	};
}
function toBrief(row) {
	const coupon = row.quote.coupon;
	return {
		name: row.item.name,
		restaurant: row.item.restaurant,
		menuPrice: row.item.price,
		estimatedTotal: row.quote.estimatedTotal,
		perPerson: row.quote.perPerson,
		serves: row.item.serves,
		coupon: coupon ? coupon.code ?? coupon.label : "",
		couponNote: row.quote.couponReason,
		delivery: row.quote.delivery,
		fees: row.quote.platformFee + row.quote.packaging + row.quote.tax,
		diet: row.item.diet,
		cuisine: row.item.cuisine,
		spice: row.item.spice,
		protein: row.item.protein,
		minutes: row.minutes,
		why: row.why
	};
}
function apiOrigin() {
	const value = {
		"BASE_URL": "/",
		"DEV": false,
		"MODE": "production",
		"PROD": true,
		"SSR": true,
		"TSS_DEV_SERVER": "false",
		"TSS_DEV_SSR_STYLES_BASEPATH": "/",
		"TSS_DEV_SSR_STYLES_ENABLED": "true",
		"TSS_DISABLE_CSRF_MIDDLEWARE_WARNING": "false",
		"TSS_INLINE_CSS_ENABLED": "false",
		"TSS_ROUTER_BASEPATH": "",
		"TSS_SERVER_FN_BASE": "/_serverFn/",
		"VITE_AUTH_ENABLED": "false",
		"VITE_DEV_SERVER_HOST": "0.0.0.0"
	}.VITE_SMARTBITE_API;
	return typeof value === "string" && value.length > 0 ? value.replace(/\/$/, "") : null;
}
async function postJson(path, body) {
	const origin = apiOrigin();
	if (!origin) return null;
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), 25e3);
	try {
		const res = await fetch(`${origin}${path}`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(body),
			signal: controller.signal
		});
		if (!res.ok) return null;
		return await res.json();
	} catch {
		return null;
	} finally {
		clearTimeout(timer);
	}
}
async function askBoard(input) {
	const read = boardForQuestion(input.message, input.prefs);
	const menu = [...read.board.picks, ...read.board.stretch].slice(0, 8).map(toBrief);
	const remote = await postJson("/ask", {
		message: input.message,
		prefs: read.prefs,
		menu
	});
	if (remote && typeof remote === "object" && "reply" in remote) {
		const reply = remote.reply;
		if (typeof reply === "string" && reply.trim()) return {
			text: reply.trim(),
			from: "api",
			note: read.note
		};
	}
	try {
		const result = await askSmartBite({ data: {
			message: input.message,
			plan: {
				...read.prefs,
				assumed: read.assumed
			},
			picks: menu,
			history: input.history
		} });
		if (result.ok) return {
			text: result.text,
			from: "assistant",
			note: read.note
		};
	} catch {}
	return {
		text: answerFromMenu(input.message, read.prefs, read.board),
		from: "menu",
		note: read.note
	};
}
var STARTERS = [
	"Find something filling under ₹120.",
	"Which coupon gives the lowest final price?",
	"I want something spicy under ₹150.",
	"Find a good deal for two people.",
	"I am bored of mess food. Suggest something different."
];
function AskView({ seed }) {
	const ready = useHydrated();
	const prefs = useSmartBite((state) => state.prefs);
	const messages = useSmartBite((state) => state.messages);
	const pushMessage = useSmartBite((state) => state.pushMessage);
	const clearChat = useSmartBite((state) => state.clearChat);
	const [draft, setDraft] = (0, import_react.useState)("");
	const [pending, setPending] = (0, import_react.useState)(false);
	const [note, setNote] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (seed) setDraft(seed);
	}, [seed]);
	const shown = ready ? messages : [];
	async function send(text) {
		const trimmed = text.trim();
		if (!trimmed || pending) return;
		const history = useSmartBite.getState().messages.map((message) => ({
			role: message.role,
			text: message.text
		}));
		pushMessage({
			id: crypto.randomUUID(),
			role: "user",
			text: trimmed
		});
		setDraft("");
		setPending(true);
		setNote(null);
		const result = await askBoard({
			message: trimmed,
			prefs: useSmartBite.getState().prefs,
			history
		});
		pushMessage({
			id: crypto.randomUUID(),
			role: "assistant",
			text: result.text
		});
		setNote(result.note ? result.note : result.from === "menu" ? "Answered from the demo board. The assistant did not reply." : null);
		setPending(false);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto flex min-h-[70dvh] max-w-2xl flex-col",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-semibold tracking-widest text-muted uppercase",
					children: "Ask"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-2 flex items-end justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-4xl",
						children: "Which deal actually wins?"
					}), shown.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "btn btn-ghost",
						onClick: clearChat,
						children: "Clear"
					}) : null]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted",
					children: prefs ? "Answers use your plan and the demo board only." : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: ["No plan yet, so answers assume a ₹149 veg lunch. ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/plan",
						className: "underline",
						children: "Set your own."
					})] })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-xs text-muted",
					children: DEMO_DISCLAIMER
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 flex flex-1 flex-col gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "bubble-bot",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Ask for a filling plate, a coupon, or a share box. I will quote estimated payables, not menu stickers, and I will not invent a code." })
					}),
					shown.map((message) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: message.role === "user" ? "bubble-user" : "bubble-bot",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: message.text })
					}, message.id)),
					pending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "bubble-bot",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-muted",
							children: "Checking the demo board…"
						})
					}) : null,
					note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted",
						children: note
					}) : null
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sticky bottom-20 z-20 mt-4 grid gap-3 bg-paper pt-2 md:bottom-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "min-w-0 overflow-x-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex w-max gap-2",
						children: STARTERS.map((prompt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "chip shrink-0",
							onClick: () => void send(prompt),
							disabled: pending || !ready,
							children: prompt
						}, prompt))
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "flex gap-2",
					onSubmit: (event) => {
						event.preventDefault();
						send(draft);
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "sr-only",
							htmlFor: "ask",
							children: "Ask SmartBite"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "ask",
							value: draft,
							onChange: (event) => setDraft(event.target.value),
							placeholder: "Best deal for two under 200?",
							maxLength: 400,
							className: "chip min-w-0 flex-1 text-left"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							className: "btn btn-primary size-11 shrink-0 px-0",
							"aria-label": "Send",
							disabled: pending || !ready || !draft.trim(),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, {
								className: "size-4",
								"aria-hidden": true
							})
						})
					]
				})]
			})
		]
	});
}
function AskPage() {
	const { q } = Route$2.useSearch();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AskView, { seed: q });
}
export { AskPage as component };
