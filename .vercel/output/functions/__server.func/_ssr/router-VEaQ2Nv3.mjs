import { r as __toESM } from "../_runtime.mjs";
import { _ as createFileRoute, d as HeadContent, f as useRouterState, g as lazyRouteComponent, h as Outlet, m as createRouter, u as Scripts, v as createRootRoute, x as useRouter, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as SlidersHorizontal, c as MessageCircle, i as Tag, l as House, o as ShoppingBag, r as TriangleAlert, t as X } from "../_libs/lucide-react.mjs";
import { o as require_jsx_runtime, s as require_react } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { a as union, i as string, n as number, r as object, t as literal } from "../_libs/zod.mjs";
import { a as DialogOverlay, i as DialogDescription, n as DialogClose, o as DialogPortal, r as DialogContent, s as DialogTitle, t as Dialog } from "../_libs/@radix-ui/react-dialog+[...].mjs";
import { n as toast, t as Toaster } from "../_libs/sonner.mjs";
import { n as TSS_SERVER_FUNCTION, r as getServerFnById, t as createServerFn } from "./ssr.mjs";
import { n as create, t as persist } from "../_libs/zustand.mjs";
// node_modules/.nitro/vite/services/ssr/assets/router-VEaQ2Nv3.js
var import_jsx_runtime = require_jsx_runtime();
var import_react = /* @__PURE__ */ __toESM(require_react());
var __defProp = Object.defineProperty;
var __exportAll = (all, flags) => {
	let target = Object.setPrototypeOf({}, null);
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
	if (!(flags & 1)) __defProp(target, Symbol.toStringTag, { value: "Module" });
	return flags & 2 ? target : Object.preventExtensions(target);
};
var FALLBACK_MESSAGE = "An unexpected error occurred. Try reloading the page.";
function errorMessage(error) {
	if (error instanceof Error && error.message) return error.message;
	if (typeof error === "string" && error) return error;
	return FALLBACK_MESSAGE;
}
function AppErrorComponent({ error }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "flex min-h-screen flex-col items-center justify-center gap-3 px-6 text-center bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-red-500",
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, {
					className: "size-10",
					strokeWidth: 2
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-lg font-semibold",
				children: "Something went wrong"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "max-w-md text-sm break-words text-zinc-500 dark:text-zinc-400",
				children: errorMessage(error)
			})
		]
	});
}
/**
* Path-based preview hosts serve the dev server under `/{port_id}/` and strip
* that prefix before forwarding, so SSR sees `/` while the browser URL keeps the
* prefix. TanStack Start resets `basepath` on hydration, so a `rewrite` keeps
* client routing and generated links aligned with the public URL.
*/
var PATH_BASED_PREVIEW_HOSTS = /* @__PURE__ */ new Set([
	"preview.grok.genai.mil",
	"preview.grok.mil",
	"preview.grokgsac.com"
]);
var PORT_ID_PREFIX = /^\/hds-[a-z0-9]+-\d+-[a-z0-9]+(?=\/|$)/i;
function previewPathPrefix(hostname, pathname) {
	if (!PATH_BASED_PREVIEW_HOSTS.has(hostname.toLowerCase())) return void 0;
	return PORT_ID_PREFIX.exec(pathname)?.[0];
}
function prefixRewrite(prefix) {
	return {
		input: ({ url }) => {
			if (url.pathname === prefix) url.pathname = "/";
			else if (url.pathname.startsWith(`${prefix}/`)) url.pathname = url.pathname.slice(prefix.length);
			return url;
		},
		output: ({ url }) => {
			url.pathname = `${prefix}${url.pathname}`;
			return url;
		}
	};
}
function previewPathRewrite() {
	if (typeof window === "undefined") return void 0;
	const prefix = previewPathPrefix(window.location.hostname, window.location.pathname);
	return prefix ? prefixRewrite(prefix) : void 0;
}
/**
* App-wide client provider mounted once near the root (in `src/routes/__root.tsx`):
*
*   <AuthProvider><Outlet /></AuthProvider>
*
* Better Auth's React client (`@/lib/auth/client`) needs NO context provider —
* its `useSession()` works standalone — so this is a passthrough today. It's
* kept as the single, stable mount point for any future client-side providers
* (e.g. a toast or theme provider) without churning the root shell.
*/
function AuthProvider({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
}
var CONNECTOR_TOKEN_READY_EVENT = "grok:connector-token-ready";
function isGrokEmbedderOrigin(origin) {
	try {
		const url = new URL(origin);
		if (url.protocol !== "https:" && url.protocol !== "http:") return false;
		const host = url.hostname.toLowerCase();
		if (host === "grok.com" || host.endsWith(".grok.com")) return true;
		if (host === "localhost" || host === "127.0.0.1" || host === "[::1]") return true;
		return false;
	} catch {
		return false;
	}
}
function isSandboxPreviewGuestHost(hostname) {
	const host = hostname.toLowerCase();
	return host === "grok-sandbox.com" || host.endsWith(".grok-sandbox.com");
}
function isRemintPreviewPair(guestHost, parentHost) {
	const guest = guestHost.toLowerCase();
	const parent = parentHost.toLowerCase();
	const i = guest.indexOf(".preview.");
	if (i <= 0) return false;
	const label = guest.slice(0, i);
	const rest = guest.slice(i + 9);
	if (label.includes(".") || !rest.includes(".")) return false;
	return parent === rest || parent === `grok.${rest}`;
}
function resolveParentEmbedderOrigin(parentIsSelf, referrer, ancestorOrigin, guestHostname = "") {
	if (parentIsSelf) return null;
	for (const candidate of [referrer, ancestorOrigin ?? ""].filter(Boolean)) try {
		const url = new URL(candidate.includes("://") ? candidate : `https://${candidate}`);
		if (url.protocol !== "https:" && url.protocol !== "http:") continue;
		if (isGrokEmbedderOrigin(url.origin)) return url.origin;
		if (isSandboxPreviewGuestHost(guestHostname) || isRemintPreviewPair(guestHostname, url.hostname)) return url.origin;
	} catch {}
	return null;
}
/**
* Guest side of the grok-web ↔ sandbox preview postMessage bridge.
*
* Activates only when this page is framed by an allowlisted Grok embedder.
* Top-level runs (download/export, local `npm run dev`, deployed sites) noop.
*/
var PREVIEW_BRIDGE_CHANNEL = "grok-preview-bridge";
var EnvelopeSchema = object({
	channel: literal(PREVIEW_BRIDGE_CHANNEL),
	version: number().int().positive(),
	type: string().min(1)
});
var HelloSchema = EnvelopeSchema.extend({ type: literal("hello") });
var NavigateSchema = EnvelopeSchema.extend({
	type: literal("navigate"),
	path: string().min(1)
});
var HistorySchema = EnvelopeSchema.extend({
	type: literal("history"),
	delta: union([literal(-1), literal(1)])
});
var ConnectorTokenReadySchema = EnvelopeSchema.extend({ type: literal("connector-token-ready") });
function isSafeBridgePath(path) {
	if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\")) return false;
	try {
		return new URL(path, "https://preview.invalid").origin === "https://preview.invalid";
	} catch {
		return false;
	}
}
/**
* Origin of the Grok embedder framing this page, or null when the page runs
* top-level (download/export, local `npm run dev`, deployed sites) or under a
* non-Grok parent. Client-only; null during SSR.
*/
function resolveCurrentEmbedderOrigin() {
	if (typeof window === "undefined") return null;
	const ancestorOrigin = typeof location.ancestorOrigins !== "undefined" && location.ancestorOrigins.length > 0 ? location.ancestorOrigins[0] : null;
	return resolveParentEmbedderOrigin(window.parent === window, document.referrer, ancestorOrigin, window.location.hostname);
}
/**
* Install host↔guest messaging. Returns a dispose function.
* Noops (returns a no-op dispose) when not embedded under a Grok parent.
*/
function installPreviewHostBridge(options = {}) {
	const parentOrigin = resolveCurrentEmbedderOrigin();
	if (parentOrigin === null) return () => {};
	const ROOT_STATE_KEY = "__grokPreviewBridgeRoot";
	const originalPushState = window.history.pushState.bind(window.history);
	const originalReplaceState = window.history.replaceState.bind(window.history);
	const isAtHistoryRoot = () => {
		const state = window.history.state;
		return Boolean(state && typeof state === "object" && state[ROOT_STATE_KEY] === true);
	};
	try {
		const current = window.history.state;
		if (!(current !== null && typeof current === "object" && Object.prototype.hasOwnProperty.call(current, ROOT_STATE_KEY))) {
			const isRoot = window.history.length <= 1;
			originalReplaceState(current && typeof current === "object" ? {
				...current,
				[ROOT_STATE_KEY]: isRoot
			} : { [ROOT_STATE_KEY]: isRoot }, "", window.location.href);
		}
	} catch {}
	const post = (message) => {
		window.parent.postMessage(message, parentOrigin);
	};
	const reportLocation = () => {
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "location",
			path: window.location.pathname || "/",
			search: window.location.search,
			hash: window.location.hash
		});
	};
	const reportRoutes = () => {
		const paths = options.getRoutePaths?.() ?? [];
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "routes",
			paths
		});
	};
	const defaultNavigate = (path) => {
		if (!isSafeBridgePath(path)) return;
		try {
			const url = new URL(path, window.location.origin);
			if (url.origin !== window.location.origin) return;
			const next = `${url.pathname}${url.search}${url.hash}`;
			window.history.pushState(window.history.state, "", next);
			window.dispatchEvent(new PopStateEvent("popstate", { state: window.history.state }));
		} catch {}
	};
	const navigate = (path) => {
		if (!isSafeBridgePath(path)) return;
		if (options.navigate) {
			options.navigate(path);
			return;
		}
		defaultNavigate(path);
	};
	const announce = () => {
		reportLocation();
		reportRoutes();
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "ready"
		});
	};
	const onHello = (data) => {
		if (!HelloSchema.safeParse(data).success) return;
		announce();
	};
	const onNavigate = (data) => {
		const parsed = NavigateSchema.safeParse(data);
		if (!parsed.success) return;
		navigate(parsed.data.path);
		queueMicrotask(reportLocation);
	};
	const onHistory = (data) => {
		const parsed = HistorySchema.safeParse(data);
		if (!parsed.success) return;
		if (parsed.data.delta === -1 && isAtHistoryRoot()) return;
		window.history.go(parsed.data.delta);
	};
	const onConnectorTokenReady = (data) => {
		if (!ConnectorTokenReadySchema.safeParse(data).success) return;
		window.dispatchEvent(new Event(CONNECTOR_TOKEN_READY_EVENT));
	};
	const hostMessageHandlers = /* @__PURE__ */ new Map([
		["hello", onHello],
		["navigate", onNavigate],
		["history", onHistory],
		["connector-token-ready", onConnectorTokenReady]
	]);
	const onMessage = (event) => {
		if (event.source !== window.parent) return;
		if (event.origin !== parentOrigin) return;
		const envelope = EnvelopeSchema.safeParse(event.data);
		if (!envelope.success || envelope.data.version !== 1) return;
		hostMessageHandlers.get(envelope.data.type)?.(event.data);
	};
	const onPopState = () => {
		reportLocation();
	};
	const onHashChange = () => {
		reportLocation();
	};
	window.history.pushState = (data, unused, url) => {
		const next = data && typeof data === "object" ? {
			...data,
			[ROOT_STATE_KEY]: false
		} : data;
		originalPushState(next, unused, url);
		reportLocation();
	};
	window.history.replaceState = (data, unused, url) => {
		const next = isAtHistoryRoot() ? {
			...data && typeof data === "object" ? data : {},
			[ROOT_STATE_KEY]: true
		} : data;
		originalReplaceState(next, unused, url);
		reportLocation();
	};
	window.addEventListener("message", onMessage);
	window.addEventListener("popstate", onPopState);
	window.addEventListener("hashchange", onHashChange);
	announce();
	return () => {
		window.removeEventListener("message", onMessage);
		window.removeEventListener("popstate", onPopState);
		window.removeEventListener("hashchange", onHashChange);
		window.history.pushState = originalPushState;
		window.history.replaceState = originalReplaceState;
	};
}
/** Collect static path patterns from a TanStack route tree (best-effort). */
function collectRoutePathsFromTree(routeTree) {
	const paths = /* @__PURE__ */ new Set();
	const walk = (node) => {
		if (!node || typeof node !== "object") return;
		const record = node;
		const full = typeof record.fullPath === "string" ? record.fullPath : typeof record.path === "string" ? record.path : null;
		if (full !== null && full !== "") paths.add(full.startsWith("/") ? full : `/${full}`);
		else if (full === "") paths.add("/");
		const children = record.children;
		if (Array.isArray(children)) for (const child of children) walk(child);
		else if (children && typeof children === "object") for (const child of Object.values(children)) walk(child);
	};
	walk(routeTree);
	return [...paths];
}
/**
* Mount once in `__root.tsx` so the Grok preview chrome can drive navigation
* (and later receive registered routes). Noops when the app is not embedded.
*/
function PreviewHostBridge() {
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		return installPreviewHostBridge({
			navigate: (path) => {
				router.history.push(path);
			},
			getRoutePaths: () => collectRoutePathsFromTree(router.routeTree)
		});
	}, [router]);
	return null;
}
function rupee(value) {
	return `₹${Math.round(value).toLocaleString("en-IN")}`;
}
function Breakdown({ quote }) {
	const lines = [
		{
			label: "Menu subtotal",
			value: rupee(quote.itemSubtotal)
		},
		{
			label: quote.coupon ? `Coupon ${quote.coupon.code ?? quote.coupon.label}` : "Coupon",
			value: quote.couponDiscount > 0 ? `−${rupee(quote.couponDiscount)}` : "Not applied",
			mute: quote.couponDiscount === 0
		},
		{
			label: "Delivery, estimated",
			value: quote.delivery === 0 ? "₹0" : rupee(quote.delivery)
		},
		{
			label: "Platform fee, estimated",
			value: rupee(quote.platformFee)
		},
		{
			label: "Packaging, estimated",
			value: rupee(quote.packaging)
		},
		{
			label: "Tax, estimated",
			value: rupee(quote.tax)
		}
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "card px-4 py-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
				className: "grid gap-2 text-sm",
				children: [lines.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-baseline justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
						className: line.mute ? "text-muted" : "",
						children: line.label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
						className: `tabular-nums ${line.mute ? "text-muted" : "font-semibold"}`,
						children: line.value
					})]
				}, line.label)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-baseline justify-between gap-3 border-t border-ink/10 pt-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
						className: "font-semibold",
						children: "Estimated payable"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
						className: "font-display text-2xl tabular-nums",
						children: rupee(quote.estimatedTotal)
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-xs text-muted",
				children: quote.disclaimer
			}),
			quote.savings > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1 text-xs text-muted",
				children: [
					"About ",
					rupee(quote.savings),
					" under the struck menu price plus full illustrative delivery. Not a verified saving."
				]
			}) : null
		]
	});
}
var catalog_default = {
	source: "illustrative_demo",
	disclaimer: "Illustrative demo data. Not live Swiggy inventory or verified offers. Ratings, times, nutrition, strikes and coupons are fixtures so the product can be tried without a Swiggy session.",
	items: [
		{
			"serves": 1,
			"id": "masala-dosa",
			"name": "Masala dosa",
			"restaurant": "Annapurna Tiffin",
			"cuisine": "South Indian",
			"diet": "veg",
			"price": 119,
			"originalPrice": null,
			"rating": 4.6,
			"timeMins": 22,
			"calories": 520,
			"protein": 12,
			"spice": "medium",
			"mealTimes": ["breakfast", "lunch"],
			"zone": "South Mess",
			"image": "/meals/dosa.jpg",
			"includes": "Crisp dosa, potato masala, sambar, coconut chutney"
		},
		{
			"serves": 1,
			"id": "ghee-idli",
			"name": "Ghee idli bowl",
			"restaurant": "Annapurna Tiffin",
			"cuisine": "South Indian",
			"diet": "veg",
			"price": 79,
			"originalPrice": null,
			"rating": 4.4,
			"timeMins": 16,
			"calories": 290,
			"protein": 8,
			"spice": "mild",
			"mealTimes": ["breakfast"],
			"zone": "South Mess",
			"image": "/meals/idli.jpg",
			"includes": "One ghee idli sitting in sambar"
		},
		{
			"serves": 1,
			"id": "mini-thali",
			"name": "Mini veg thali",
			"restaurant": "Mess & Co.",
			"cuisine": "North Indian",
			"diet": "veg",
			"price": 149,
			"originalPrice": 179,
			"rating": 4.3,
			"timeMins": 28,
			"calories": 690,
			"protein": 20,
			"spice": "medium",
			"mealTimes": ["lunch", "dinner"],
			"zone": "Hostel Circle",
			"image": "/meals/thali.jpg",
			"includes": "Roti, dal, sabzi, curd, salad"
		},
		{
			"serves": 1,
			"id": "rajma-chawal",
			"name": "Rajma chawal",
			"restaurant": "Mess & Co.",
			"cuisine": "North Indian",
			"diet": "veg",
			"price": 129,
			"originalPrice": null,
			"rating": 4.5,
			"timeMins": 24,
			"calories": 560,
			"protein": 18,
			"spice": "mild",
			"mealTimes": ["lunch", "dinner"],
			"zone": "Hostel Circle",
			"image": "/meals/rajma.jpg",
			"includes": "Kidney-bean gravy over steamed rice"
		},
		{
			"serves": 1,
			"id": "chole-bhature",
			"name": "Chole bhature",
			"restaurant": "Chai & Chole",
			"cuisine": "North Indian",
			"diet": "veg",
			"price": 139,
			"originalPrice": 169,
			"rating": 4.6,
			"timeMins": 20,
			"calories": 710,
			"protein": 16,
			"spice": "medium",
			"mealTimes": [
				"breakfast",
				"lunch",
				"snacks"
			],
			"zone": "North Gate",
			"image": "/meals/chole.jpg",
			"includes": "Two bhature, chole, onion salad"
		},
		{
			"serves": 1,
			"id": "tawa-paneer",
			"name": "Tawa chilli paneer",
			"restaurant": "Charcoal Kitchen",
			"cuisine": "North Indian",
			"diet": "veg",
			"price": 189,
			"originalPrice": 229,
			"rating": 4.5,
			"timeMins": 26,
			"calories": 540,
			"protein": 26,
			"spice": "hot",
			"mealTimes": ["lunch", "dinner"],
			"zone": "Library Lawn",
			"image": "/meals/paneer.jpg",
			"includes": "Pan-seared paneer, no gravy flood"
		},
		{
			"serves": 1,
			"id": "chicken-biryani",
			"name": "Chicken dum biryani",
			"restaurant": "Dum House",
			"cuisine": "Biryani",
			"diet": "non-veg",
			"price": 219,
			"originalPrice": 269,
			"rating": 4.7,
			"timeMins": 32,
			"calories": 780,
			"protein": 34,
			"spice": "medium",
			"mealTimes": ["lunch", "dinner"],
			"zone": "North Gate",
			"image": "/meals/biryani.jpg",
			"includes": "Half portion, sealed pot, one chicken piece"
		},
		{
			"serves": 1,
			"id": "veg-momos",
			"name": "Steamed veg momos",
			"restaurant": "Momo Point",
			"cuisine": "Chinese",
			"diet": "veg",
			"price": 109,
			"originalPrice": null,
			"rating": 4.4,
			"timeMins": 18,
			"calories": 340,
			"protein": 11,
			"spice": "medium",
			"mealTimes": [
				"lunch",
				"snacks",
				"dinner"
			],
			"zone": "Hostel Circle",
			"image": "/meals/momo.jpg",
			"includes": "Steamed momos with chilli dip"
		},
		{
			"serves": 1,
			"id": "veg-frankie",
			"name": "Veg frankie",
			"restaurant": "The Hostel Roll",
			"cuisine": "Rolls",
			"diet": "veg",
			"price": 99,
			"originalPrice": null,
			"rating": 4.3,
			"timeMins": 14,
			"calories": 420,
			"protein": 10,
			"spice": "mild",
			"mealTimes": [
				"lunch",
				"snacks",
				"dinner"
			],
			"zone": "Hostel Circle",
			"image": "/meals/frankie.jpg",
			"includes": "Roomali roll, spiced vegetables"
		},
		{
			"serves": 1,
			"id": "vada-pav",
			"name": "Vada pav, pair",
			"restaurant": "Gate Stall",
			"cuisine": "Street",
			"diet": "veg",
			"price": 70,
			"originalPrice": null,
			"rating": 4.2,
			"timeMins": 12,
			"calories": 480,
			"protein": 9,
			"spice": "hot",
			"mealTimes": ["breakfast", "snacks"],
			"zone": "North Gate",
			"image": "/meals/vada.jpg",
			"includes": "Two pav, dry garlic chutney, fried chilli"
		},
		{
			"serves": 1,
			"id": "cold-coffee",
			"name": "Tall cold coffee",
			"restaurant": "Filter House",
			"cuisine": "Cafe",
			"diet": "veg",
			"price": 129,
			"originalPrice": 159,
			"rating": 4.6,
			"timeMins": 12,
			"calories": 280,
			"protein": 6,
			"spice": "mild",
			"mealTimes": ["snacks"],
			"zone": "Library Lawn",
			"image": "/meals/coffee.jpg",
			"includes": "Iced coffee, no sandwich"
		},
		{
			"serves": 1,
			"id": "chilli-toast",
			"name": "Cheese chilli toast",
			"restaurant": "Filter House",
			"cuisine": "Cafe",
			"diet": "veg",
			"price": 119,
			"originalPrice": null,
			"rating": 4.3,
			"timeMins": 14,
			"calories": 470,
			"protein": 16,
			"spice": "medium",
			"mealTimes": ["breakfast", "snacks"],
			"zone": "Library Lawn",
			"image": "/meals/pizza.jpg",
			"includes": "Two slices, onion, capsicum, cheese"
		},
		{
			"serves": 1,
			"id": "poha-bowl",
			"name": "Indori poha bowl",
			"restaurant": "Annapurna Tiffin",
			"cuisine": "Street",
			"diet": "veg",
			"price": 65,
			"originalPrice": null,
			"rating": 4.4,
			"timeMins": 12,
			"calories": 320,
			"protein": 7,
			"spice": "mild",
			"mealTimes": ["breakfast", "snacks"],
			"zone": "South Mess",
			"image": "/meals/idli.jpg",
			"includes": "Steamed poha, sev, peanuts, lemon"
		},
		{
			"serves": 1,
			"id": "paneer-paratha",
			"name": "Paneer paratha combo",
			"restaurant": "Mess & Co.",
			"cuisine": "North Indian",
			"diet": "veg",
			"price": 129,
			"originalPrice": 159,
			"rating": 4.5,
			"timeMins": 18,
			"calories": 590,
			"protein": 19,
			"spice": "medium",
			"mealTimes": [
				"breakfast",
				"lunch",
				"dinner"
			],
			"zone": "Hostel Circle",
			"image": "/meals/thali.jpg",
			"includes": "Two stuffed parathas, curd, pickle"
		},
		{
			"serves": 1,
			"id": "dal-khichdi",
			"name": "Dal tadka khichdi",
			"restaurant": "Mess & Co.",
			"cuisine": "North Indian",
			"diet": "veg",
			"price": 115,
			"originalPrice": null,
			"rating": 4.4,
			"timeMins": 20,
			"calories": 490,
			"protein": 16,
			"spice": "mild",
			"mealTimes": ["lunch", "dinner"],
			"zone": "Hostel Circle",
			"image": "/meals/rajma.jpg",
			"includes": "Moong dal khichdi with ghee tadka and papad"
		},
		{
			"serves": 1,
			"id": "veg-biryani",
			"name": "Subz dum biryani",
			"restaurant": "Dum House",
			"cuisine": "Biryani",
			"diet": "veg",
			"price": 159,
			"originalPrice": 189,
			"rating": 4.3,
			"timeMins": 28,
			"calories": 620,
			"protein": 14,
			"spice": "medium",
			"mealTimes": ["lunch", "dinner"],
			"zone": "North Gate",
			"image": "/meals/biryani.jpg",
			"includes": "Veg biryani handi with raita"
		},
		{
			"serves": 1,
			"id": "paneer-biryani",
			"name": "Paneer tikka biryani",
			"restaurant": "Dum House",
			"cuisine": "Biryani",
			"diet": "veg",
			"price": 179,
			"originalPrice": 219,
			"rating": 4.6,
			"timeMins": 29,
			"calories": 680,
			"protein": 24,
			"spice": "hot",
			"mealTimes": ["lunch", "dinner"],
			"zone": "Hostel Circle",
			"image": "/meals/biryani.jpg",
			"includes": "Charred paneer cubes, fragrant rice, salan"
		},
		{
			"serves": 1,
			"id": "egg-biryani",
			"name": "Egg dum biryani",
			"restaurant": "Dum House",
			"cuisine": "Biryani",
			"diet": "egg",
			"price": 155,
			"originalPrice": null,
			"rating": 4.5,
			"timeMins": 26,
			"calories": 640,
			"protein": 22,
			"spice": "medium",
			"mealTimes": ["lunch", "dinner"],
			"zone": "North Gate",
			"image": "/meals/biryani.jpg",
			"includes": "Two boiled eggs, spiced rice, raita"
		},
		{
			"serves": 1,
			"id": "egg-roll",
			"name": "Double egg kathi roll",
			"restaurant": "The Hostel Roll",
			"cuisine": "Rolls",
			"diet": "egg",
			"price": 99,
			"originalPrice": 119,
			"rating": 4.6,
			"timeMins": 14,
			"calories": 460,
			"protein": 18,
			"spice": "medium",
			"mealTimes": [
				"breakfast",
				"lunch",
				"snacks",
				"dinner"
			],
			"zone": "Hostel Circle",
			"image": "/meals/frankie.jpg",
			"includes": "Flaky paratha, two eggs, green chutney, onion"
		},
		{
			"serves": 1,
			"id": "egg-bhurji-pav",
			"name": "Egg bhurji pav",
			"restaurant": "Gate Stall",
			"cuisine": "Street",
			"diet": "egg",
			"price": 89,
			"originalPrice": null,
			"rating": 4.4,
			"timeMins": 13,
			"calories": 440,
			"protein": 19,
			"spice": "hot",
			"mealTimes": [
				"breakfast",
				"snacks",
				"dinner"
			],
			"zone": "North Gate",
			"image": "/meals/vada.jpg",
			"includes": "Spiced scrambled eggs with two buttered pav"
		},
		{
			"serves": 1,
			"id": "egg-curry-rice",
			"name": "Egg curry rice bowl",
			"restaurant": "Mess & Co.",
			"cuisine": "North Indian",
			"diet": "egg",
			"price": 139,
			"originalPrice": null,
			"rating": 4.4,
			"timeMins": 22,
			"calories": 580,
			"protein": 23,
			"spice": "medium",
			"mealTimes": ["lunch", "dinner"],
			"zone": "Library Lawn",
			"image": "/meals/rajma.jpg",
			"includes": "Two eggs in homestyle gravy over rice"
		},
		{
			"serves": 1,
			"id": "chicken-roll",
			"name": "Chicken tikka roll",
			"restaurant": "The Hostel Roll",
			"cuisine": "Rolls",
			"diet": "non-veg",
			"price": 149,
			"originalPrice": 179,
			"rating": 4.7,
			"timeMins": 16,
			"calories": 510,
			"protein": 28,
			"spice": "hot",
			"mealTimes": [
				"lunch",
				"snacks",
				"dinner"
			],
			"zone": "Hostel Circle",
			"image": "/meals/frankie.jpg",
			"includes": "Grilled chicken tikka, mint mayo, crisp onion"
		},
		{
			"serves": 1,
			"id": "chicken-momos",
			"name": "Spicy chicken momos",
			"restaurant": "Momo Point",
			"cuisine": "Chinese",
			"diet": "non-veg",
			"price": 129,
			"originalPrice": null,
			"rating": 4.6,
			"timeMins": 18,
			"calories": 390,
			"protein": 21,
			"spice": "hot",
			"mealTimes": ["snacks", "dinner"],
			"zone": "Hostel Circle",
			"image": "/meals/momo.jpg",
			"includes": "Eight steamed momos with fiery red chutney"
		},
		{
			"serves": 1,
			"id": "chicken-fried-rice",
			"name": "Chicken fried rice",
			"restaurant": "Wok Campus",
			"cuisine": "Chinese",
			"diet": "non-veg",
			"price": 169,
			"originalPrice": 199,
			"rating": 4.5,
			"timeMins": 22,
			"calories": 650,
			"protein": 27,
			"spice": "medium",
			"mealTimes": ["lunch", "dinner"],
			"zone": "Library Lawn",
			"image": "/meals/momo.jpg",
			"includes": "Wok-tossed rice, shredded chicken, spring onion"
		},
		{
			"serves": 1,
			"id": "veg-hakka-noodles",
			"name": "Veg hakka noodles",
			"restaurant": "Wok Campus",
			"cuisine": "Chinese",
			"diet": "veg",
			"price": 125,
			"originalPrice": null,
			"rating": 4.3,
			"timeMins": 19,
			"calories": 530,
			"protein": 11,
			"spice": "medium",
			"mealTimes": [
				"lunch",
				"snacks",
				"dinner"
			],
			"zone": "Library Lawn",
			"image": "/meals/momo.jpg",
			"includes": "Tossed noodles, cabbage, capsicum, soy garlic"
		},
		{
			"serves": 1,
			"id": "paneer-roll",
			"name": "Achari paneer roll",
			"restaurant": "The Hostel Roll",
			"cuisine": "Rolls",
			"diet": "veg",
			"price": 135,
			"originalPrice": null,
			"rating": 4.5,
			"timeMins": 15,
			"calories": 490,
			"protein": 20,
			"spice": "medium",
			"mealTimes": [
				"lunch",
				"snacks",
				"dinner"
			],
			"zone": "North Gate",
			"image": "/meals/frankie.jpg",
			"includes": "Roasted paneer cubes, tangy achari dressing"
		},
		{
			"serves": 1,
			"id": "onion-uttapam",
			"name": "Onion tomato uttapam",
			"restaurant": "Annapurna Tiffin",
			"cuisine": "South Indian",
			"diet": "veg",
			"price": 105,
			"originalPrice": null,
			"rating": 4.4,
			"timeMins": 19,
			"calories": 410,
			"protein": 10,
			"spice": "mild",
			"mealTimes": ["breakfast", "lunch"],
			"zone": "South Mess",
			"image": "/meals/dosa.jpg",
			"includes": "Thick savoury pancake with sambar and chutney"
		},
		{
			"serves": 1,
			"id": "rava-dosa",
			"name": "Mysore masala dosa",
			"restaurant": "Annapurna Tiffin",
			"cuisine": "South Indian",
			"diet": "veg",
			"price": 139,
			"originalPrice": 159,
			"rating": 4.7,
			"timeMins": 23,
			"calories": 540,
			"protein": 13,
			"spice": "hot",
			"mealTimes": [
				"breakfast",
				"lunch",
				"dinner"
			],
			"zone": "South Mess",
			"image": "/meals/dosa.jpg",
			"includes": "Spicy red garlic chutney spread inside crisp dosa"
		},
		{
			"serves": 1,
			"id": "samosa-chaat",
			"name": "Punjabi samosa chaat",
			"restaurant": "Chai & Chole",
			"cuisine": "Street",
			"diet": "veg",
			"price": 75,
			"originalPrice": null,
			"rating": 4.5,
			"timeMins": 10,
			"calories": 460,
			"protein": 10,
			"spice": "medium",
			"mealTimes": ["snacks"],
			"zone": "North Gate",
			"image": "/meals/chole.jpg",
			"includes": "Crushed samosas topped with chole, curd, chutneys"
		},
		{
			"serves": 1,
			"id": "chicken-butter-bowl",
			"name": "Butter chicken rice bowl",
			"restaurant": "Charcoal Kitchen",
			"cuisine": "North Indian",
			"diet": "non-veg",
			"price": 229,
			"originalPrice": 269,
			"rating": 4.8,
			"timeMins": 27,
			"calories": 720,
			"protein": 36,
			"spice": "mild",
			"mealTimes": ["lunch", "dinner"],
			"zone": "Library Lawn",
			"image": "/meals/paneer.jpg",
			"includes": "Creamy tomato gravy, boneless chicken, jeera rice"
		},
		{
			"serves": 1,
			"id": "bun-maska-chai",
			"name": "Bun maska and masala chai",
			"restaurant": "Filter House",
			"cuisine": "Cafe",
			"diet": "veg",
			"price": 69,
			"originalPrice": null,
			"rating": 4.5,
			"timeMins": 9,
			"calories": 310,
			"protein": 6,
			"spice": "mild",
			"mealTimes": ["breakfast", "snacks"],
			"zone": "Library Lawn",
			"image": "/meals/coffee.jpg",
			"includes": "Toasted sweet bun with butter and hot chai"
		},
		{
			"serves": 1,
			"id": "sprouts-bowl",
			"name": "Masala sprouts protein bowl",
			"restaurant": "Filter House",
			"cuisine": "Cafe",
			"diet": "veg",
			"price": 89,
			"originalPrice": null,
			"rating": 4.4,
			"timeMins": 11,
			"calories": 240,
			"protein": 17,
			"spice": "medium",
			"mealTimes": ["breakfast", "snacks"],
			"zone": "South Mess",
			"image": "/meals/pizza.jpg",
			"includes": "Steamed moong sprouts, onion, tomato, lemon"
		},
		{
			"serves": 1,
			"id": "cutting-chai",
			"name": "Cutting chai and biscuit",
			"restaurant": "Filter House",
			"cuisine": "Cafe",
			"diet": "veg",
			"price": 45,
			"originalPrice": null,
			"rating": 4.2,
			"timeMins": 8,
			"calories": 180,
			"protein": 3,
			"spice": "mild",
			"mealTimes": ["breakfast", "snacks"],
			"zone": "Library Lawn",
			"image": "/meals/coffee.jpg",
			"includes": "Two cutting chais and a biscuit. A snack, not a full meal."
		},
		{
			"serves": 2,
			"id": "thali-for-two",
			"name": "Veg thali for two",
			"restaurant": "Mess & Co.",
			"cuisine": "North Indian",
			"diet": "veg",
			"price": 269,
			"originalPrice": 329,
			"rating": 4.4,
			"timeMins": 30,
			"calories": 1380,
			"protein": 40,
			"spice": "medium",
			"mealTimes": ["lunch", "dinner"],
			"zone": "Hostel Circle",
			"image": "/meals/thali.jpg",
			"includes": "Two mini thalis: roti, dal, sabzi, curd. Illustrated combo, not a verified Swiggy combo."
		},
		{
			"serves": 3,
			"id": "momo-party",
			"name": "Momos for three",
			"restaurant": "Momo Point",
			"cuisine": "Chinese",
			"diet": "veg",
			"price": 289,
			"originalPrice": 349,
			"rating": 4.4,
			"timeMins": 24,
			"calories": 1020,
			"protein": 33,
			"spice": "medium",
			"mealTimes": [
				"lunch",
				"snacks",
				"dinner"
			],
			"zone": "Hostel Circle",
			"image": "/meals/momo.jpg",
			"includes": "A shareable steamed-momo box with chilli dip. Illustrated combo for three."
		},
		{
			"serves": 2,
			"id": "biryani-for-two",
			"name": "Veg dum biryani for two",
			"restaurant": "Dum House",
			"cuisine": "Biryani",
			"diet": "veg",
			"price": 329,
			"originalPrice": 389,
			"rating": 4.5,
			"timeMins": 34,
			"calories": 1240,
			"protein": 28,
			"spice": "medium",
			"mealTimes": ["lunch", "dinner"],
			"zone": "North Gate",
			"image": "/meals/biryani.jpg",
			"includes": "One handi meant to split, with raita. Illustrated combo for two."
		},
		{
			"serves": 2,
			"id": "roll-duo",
			"name": "Frankie duo",
			"restaurant": "The Hostel Roll",
			"cuisine": "Rolls",
			"diet": "veg",
			"price": 179,
			"originalPrice": 198,
			"rating": 4.4,
			"timeMins": 16,
			"calories": 840,
			"protein": 20,
			"spice": "mild",
			"mealTimes": [
				"lunch",
				"snacks",
				"dinner"
			],
			"zone": "Hostel Circle",
			"image": "/meals/frankie.jpg",
			"includes": "Two veg frankies in one share box. Illustrated combo, not a live listing."
		}
	],
	offers: [
		{
			"id": "annapurna-flat20",
			"restaurant": "Annapurna Tiffin",
			"code": "DEMO-TIFFIN20",
			"kind": "flat",
			"flatOff": 20,
			"percentOff": 0,
			"maxDiscount": 20,
			"minOrder": 99,
			"freeDelivery": false,
			"label": "₹20 off",
			"detail": "Flat ₹20 off Annapurna Tiffin when the food subtotal is at least ₹99.",
			"restrictions": [
				"Illustrative demo code. Not a live or redeemable Swiggy coupon.",
				"Minimum food subtotal ₹99, before delivery and fees.",
				"Does not reduce delivery, platform fee, packaging or tax.",
				"One demo coupon at a time. Not stackable."
			]
		},
		{
			"id": "mess-15",
			"restaurant": "Mess & Co.",
			"code": "DEMO-MESS15",
			"kind": "percent",
			"flatOff": 0,
			"percentOff": 15,
			"maxDiscount": 40,
			"minOrder": 149,
			"freeDelivery": false,
			"label": "15% off, max ₹40",
			"detail": "15% off Mess & Co. food, capped at ₹40, when food is at least ₹149.",
			"restrictions": [
				"Illustrative demo code. Not a live or redeemable Swiggy coupon.",
				"Minimum food subtotal ₹149.",
				"Maximum discount ₹40.",
				"Fees are estimated on top of the discounted food price."
			]
		},
		{
			"id": "dum-flat50",
			"restaurant": "Dum House",
			"code": "DEMO-DUM50",
			"kind": "flat",
			"flatOff": 50,
			"percentOff": 0,
			"maxDiscount": 50,
			"minOrder": 199,
			"freeDelivery": false,
			"label": "₹50 off",
			"detail": "Flat ₹50 off Dum House when food is at least ₹199.",
			"restrictions": [
				"Illustrative demo code. Not a live or redeemable Swiggy coupon.",
				"Minimum food subtotal ₹199.",
				"A cheaper plate can beat this even if the rupee saving is smaller."
			]
		},
		{
			"id": "roll-flat25",
			"restaurant": "The Hostel Roll",
			"code": "DEMO-ROLL25",
			"kind": "flat",
			"flatOff": 25,
			"percentOff": 0,
			"maxDiscount": 25,
			"minOrder": 99,
			"freeDelivery": false,
			"label": "₹25 off",
			"detail": "Flat ₹25 off The Hostel Roll when food is at least ₹99.",
			"restrictions": [
				"Illustrative demo code. Not a live or redeemable Swiggy coupon.",
				"Minimum food subtotal ₹99.",
				"Does not waive delivery."
			]
		},
		{
			"id": "momo-20",
			"restaurant": "Momo Point",
			"code": "DEMO-MOMO20",
			"kind": "percent",
			"flatOff": 0,
			"percentOff": 20,
			"maxDiscount": 50,
			"minOrder": 129,
			"freeDelivery": false,
			"label": "20% off, max ₹50",
			"detail": "20% off Momo Point food, capped at ₹50, when food is at least ₹129.",
			"restrictions": [
				"Illustrative demo code. Not a live or redeemable Swiggy coupon.",
				"Minimum food subtotal ₹129.",
				"Maximum discount ₹50."
			]
		},
		{
			"id": "filter-freedel",
			"restaurant": "Filter House",
			"code": "DEMO-NODEV",
			"kind": "free-delivery",
			"flatOff": 0,
			"percentOff": 0,
			"maxDiscount": null,
			"minOrder": 49,
			"freeDelivery": true,
			"label": "Free delivery",
			"detail": "Waives the illustrative delivery fee at Filter House when food is at least ₹49. Platform fee, packaging and tax still apply.",
			"restrictions": [
				"Illustrative demo code. Not a live or redeemable Swiggy coupon.",
				"Minimum food subtotal ₹49.",
				"This is not a food discount. The payable total can still exceed the menu price."
			]
		},
		{
			"id": "wok-10",
			"restaurant": "Wok Campus",
			"code": "DEMO-WOK10",
			"kind": "percent",
			"flatOff": 0,
			"percentOff": 10,
			"maxDiscount": 40,
			"minOrder": 149,
			"freeDelivery": false,
			"label": "10% off, max ₹40",
			"detail": "10% off Wok Campus food, capped at ₹40, when food is at least ₹149.",
			"restrictions": [
				"Illustrative demo code. Not a live or redeemable Swiggy coupon.",
				"Minimum food subtotal ₹149.",
				"Maximum discount ₹40."
			]
		},
		{
			"id": "chole-freedel",
			"restaurant": "Chai & Chole",
			"code": null,
			"kind": "free-delivery",
			"flatOff": 0,
			"percentOff": 0,
			"maxDiscount": null,
			"minOrder": 139,
			"freeDelivery": true,
			"label": "Free delivery from ₹139",
			"detail": "No coupon code in this demo. Illustrative free delivery when Chai & Chole food is at least ₹139.",
			"restrictions": [
				"Illustrative restaurant offer. Not a verified Swiggy promotion.",
				"Minimum food subtotal ₹139.",
				"No code to type. Fees other than delivery still apply."
			]
		}
	]
};
catalog_default.source;
catalog_default.disclaimer;
var MENU = catalog_default.items;
var OFFERS = catalog_default.offers;
function itemById(id) {
	return MENU.find((item) => item.id === id) ?? null;
}
function offersFor(restaurant) {
	return OFFERS.filter((offer) => offer.restaurant === restaurant);
}
function restaurants() {
	return [...new Set(MENU.map((item) => item.restaurant))].map((name) => {
		const plates = MENU.filter((item) => item.restaurant === name);
		const offer = OFFERS.find((row) => row.restaurant === name) ?? null;
		return {
			name,
			zone: plates[0]?.zone ?? "Anywhere",
			count: plates.length,
			offer
		};
	});
}
/**
* Illustrative campus fee model. These are NOT Swiggy's fees.
* A live cart total from get_food_cart.to_pay replaces this when connected.
* Slabs are checked against food after the demo coupon, before fees.
*/
var FEE = {
	platformFee: 6,
	packagingFee: 9,
	gstPercent: 5,
	sameZoneDiscount: 12,
	otherZoneExtra: 10,
	slabs: [
		{
			minFood: 249,
			delivery: 0
		},
		{
			minFood: 179,
			delivery: 16
		},
		{
			minFood: 129,
			delivery: 22
		},
		{
			minFood: 0,
			delivery: 29
		}
	]
};
var PRICE_DISCLAIMER = "Estimated total. Delivery, platform fee, packaging and tax are illustrative, not a Swiggy checkout. Menu price alone is not what you pay.";
function halfUp(numerator) {
	return Math.floor((numerator + 50) / 100);
}
function deliveryFee(foodAfter, campus, zone, freeDelivery) {
	if (freeDelivery) return 0;
	let fee = (FEE.slabs.find((row) => foodAfter >= row.minFood) ?? FEE.slabs[FEE.slabs.length - 1])?.delivery ?? 29;
	if (campus !== "Anywhere") fee = campus === zone ? Math.max(0, fee - FEE.sameZoneDiscount) : fee + FEE.otherZoneExtra;
	return fee;
}
function taxOn(foodAfter) {
	return halfUp(FEE.gstPercent * (foodAfter + FEE.packagingFee));
}
function eligibleFood(lines) {
	return lines.reduce((sum, line) => sum + line.menuPrice * line.qty, 0);
}
function strikeFood(lines) {
	return lines.reduce((sum, line) => {
		return sum + (line.strikePrice && line.strikePrice > line.menuPrice ? line.strikePrice : line.menuPrice) * line.qty;
	}, 0);
}
function evaluateCoupon(offer, foodSubtotal) {
	if (!offer) return {
		discount: 0,
		freeDelivery: false,
		state: "none",
		reason: "No demo coupon selected."
	};
	if (foodSubtotal < offer.minOrder) {
		const short = offer.minOrder - foodSubtotal;
		return {
			discount: 0,
			freeDelivery: false,
			state: "below-minimum",
			reason: `${offer.code ?? offer.label} needs ₹${offer.minOrder} of food. This order is ₹${foodSubtotal}, short by ₹${short}. It is not applied.`
		};
	}
	if (offer.kind === "free-delivery") return {
		discount: 0,
		freeDelivery: true,
		state: "applied",
		reason: offer.code ? `${offer.code} waives illustrative delivery. It does not cut the food price. ${offer.detail}` : `${offer.label} waives illustrative delivery. No code is attached. ${offer.detail}`
	};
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
		reason: `${name} takes ₹${discount} off food.${cap} Minimum ₹${offer.minOrder} is met. Fees are still added.`
	};
}
function finish(lines, offer, campus, zone, applied) {
	const itemSubtotal = eligibleFood(lines);
	const strikeSubtotal = strikeFood(lines);
	const foodAfterDiscount = Math.max(0, itemSubtotal - applied.discount);
	const delivery = deliveryFee(foodAfterDiscount, campus, zone, applied.freeDelivery);
	const deliveryWithoutOffer = deliveryFee(foodAfterDiscount, campus, zone, false);
	const tax = taxOn(foodAfterDiscount);
	const estimatedTotal = foodAfterDiscount + delivery + FEE.platformFee + FEE.packagingFee + tax;
	const baselineTax = taxOn(strikeSubtotal);
	const baseline = strikeSubtotal + deliveryFee(strikeSubtotal, campus, zone, false) + FEE.platformFee + FEE.packagingFee + baselineTax;
	const serves = Math.max(1, lines.reduce((sum, line) => sum + line.serves * line.qty, 0));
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
		disclaimer: PRICE_DISCLAIMER
	};
}
function quoteLines(lines, offers, campus, couponId) {
	if (lines.length === 0) return finish([], null, campus, "Anywhere", evaluateCoupon(null, 0));
	const restaurant = lines[0]?.restaurant ?? "";
	const zone = lines[0]?.zone ?? "Anywhere";
	const mixed = lines.some((line) => line.restaurant !== restaurant);
	const subtotal = eligibleFood(lines);
	if (mixed) return finish(lines, null, campus, zone, {
		discount: 0,
		freeDelivery: false,
		state: "unavailable",
		reason: "A Swiggy-style cart is one restaurant. Clear it before mixing kitchens."
	});
	const pool = offers.filter((offer) => offer.restaurant === restaurant);
	if (couponId) {
		const chosen = pool.find((offer) => offer.id === couponId) ?? null;
		if (!chosen) return finish(lines, null, campus, zone, {
			discount: 0,
			freeDelivery: false,
			state: "unavailable",
			reason: "That demo coupon does not belong to this restaurant."
		});
		return finish(lines, chosen, campus, zone, evaluateCoupon(chosen, subtotal));
	}
	const auto = [null, ...pool].map((offer) => {
		const result = evaluateCoupon(offer, subtotal);
		return finish(lines, offer, campus, zone, result);
	});
	auto.sort((a, b) => a.estimatedTotal - b.estimatedTotal || b.couponDiscount - a.couponDiscount);
	const best = auto[0];
	if (!best) return finish(lines, null, campus, zone, evaluateCoupon(null, subtotal));
	if (best.couponState === "applied" || pool.length === 0) return best;
	const near = [...pool].sort((a, b) => a.minOrder - b.minOrder)[0];
	if (!near) return best;
	const missed = evaluateCoupon(near, subtotal);
	return finish(lines, near, campus, zone, missed.state === "applied" ? missed : {
		...missed,
		discount: 0,
		freeDelivery: false
	});
}
function lineFromItem(item, qty = 1) {
	return {
		id: item.id,
		name: item.name,
		restaurant: item.restaurant,
		zone: item.zone,
		menuPrice: item.price,
		strikePrice: item.originalPrice,
		qty,
		serves: item.serves
	};
}
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
/**
* Swiggy Food MCP adapter.
* Endpoint: POST https://mcp.swiggy.com/food
* Auth: OAuth 2.1 + PKCE user access token. There is no server-to-server key.
* Docs: https://mcp.swiggy.com/builders/docs/reference/food/index.md
*
* Tools this product is ready to call, and will not fake:
* - search_restaurants { query, addressId?, latitude?, longitude?, offset? }
* - search_menu { query, addressId?, latitude?, longitude?, restaurantIdOfAddedItem?, vegFilter?, offset? }
* - get_restaurant_menu { restaurantId, addressId?, latitude?, longitude?, page?, pageSize? }
* - update_food_cart { restaurantId, cartItems, addressId?, latitude?, longitude?, restaurantName? }
* - get_food_cart { addressId, restaurantName? } -> pricing.to_pay, offers.coupon_applied
* - fetch_food_coupons { restaurantId, addressId, couponCode? }
* - apply_food_coupon (only after a real cart exists; COD-compatible coupons only)
*
* place_food_order is intentionally not wired. Discovery-to-cart is the journey.
* Missing SWIGGY_MCP_ACCESS_TOKEN means demo mode. Never invent live rows.
*/
var swiggyStatus = createServerFn({ method: "POST" }).validator((input) => ({ probe: input?.probe === true })).handler(createSsrRpc("6e72f112fea2517ee8be812a96d24620445f92b873bc11b1e24e30ff1b8276c7"));
var useSmartBite = create()(persist((set) => ({
	prefs: null,
	shortlist: [],
	cart: [],
	couponId: null,
	messages: [],
	cartOpen: false,
	setPrefs: (prefs) => set({ prefs }),
	toggleShortlist: (id) => set((state) => ({ shortlist: state.shortlist.includes(id) ? state.shortlist.filter((item) => item !== id) : [...state.shortlist, id] })),
	addToCart: (itemId, restaurant, currentRestaurant) => {
		let mode = "added";
		set((state) => {
			if (currentRestaurant && currentRestaurant !== restaurant) {
				mode = "replaced";
				return {
					cart: [{
						itemId,
						qty: 1
					}],
					couponId: null
				};
			}
			if (!state.cart.find((line) => line.itemId === itemId)) return { cart: [...state.cart, {
				itemId,
				qty: 1
			}] };
			return { cart: state.cart.map((line) => line.itemId === itemId ? {
				...line,
				qty: Math.min(6, line.qty + 1)
			} : line) };
		});
		return mode;
	},
	setQty: (itemId, qty) => set((state) => ({
		cart: qty <= 0 ? state.cart.filter((line) => line.itemId !== itemId) : state.cart.map((line) => line.itemId === itemId ? {
			...line,
			qty
		} : line),
		couponId: qty <= 0 && state.cart.length <= 1 ? null : state.couponId
	})),
	clearCart: () => set({
		cart: [],
		couponId: null
	}),
	setCouponId: (couponId) => set({ couponId }),
	setCartOpen: (cartOpen) => set({ cartOpen }),
	pushMessage: (message) => set((state) => ({ messages: [...state.messages, message].slice(-24) })),
	clearChat: () => set({ messages: [] })
}), {
	name: "smartbite",
	skipHydration: true,
	partialize: (state) => ({
		prefs: state.prefs,
		shortlist: state.shortlist,
		cart: state.cart,
		couponId: state.couponId,
		messages: state.messages
	})
}));
var MEAL_TIMES = [
	"breakfast",
	"lunch",
	"snacks",
	"dinner"
];
var DIETS = [
	"veg",
	"egg",
	"non-veg",
	"anything"
];
var SPICES = [
	"mild",
	"medium",
	"hot"
];
var CUISINES = [
	"South Indian",
	"North Indian",
	"Biryani",
	"Chinese",
	"Rolls",
	"Street",
	"Cafe"
];
var PRIORITIES = [
	"protein",
	"filling",
	"light",
	"deals",
	"quick"
];
var CAMPUSES = [
	"Anywhere",
	"North Gate",
	"Hostel Circle",
	"Library Lawn",
	"South Mess"
];
var DEAL_CATEGORIES = [
	"best",
	"under99",
	"under149",
	"flat",
	"percent",
	"combos",
	"value"
];
var DEFAULT_PREFS = {
	budget: 149,
	mealTime: "lunch",
	diet: "veg",
	cuisines: [],
	spice: "medium",
	priorities: ["filling"],
	campus: "Anywhere"
};
var DEMO_DISCLAIMER = "Illustrative demo data. Not live Swiggy inventory or verified offers.";
function CartSheet() {
	const open = useSmartBite((state) => state.cartOpen);
	const setOpen = useSmartBite((state) => state.setCartOpen);
	const cart = useSmartBite((state) => state.cart);
	const couponId = useSmartBite((state) => state.couponId);
	const setCouponId = useSmartBite((state) => state.setCouponId);
	const setQty = useSmartBite((state) => state.setQty);
	const clearCart = useSmartBite((state) => state.clearCart);
	const prefs = useSmartBite((state) => state.prefs) ?? DEFAULT_PREFS;
	const [status, setStatus] = (0, import_react.useState)(null);
	const [checking, setChecking] = (0, import_react.useState)(false);
	const lines = cart.map((line) => {
		const item = itemById(line.itemId);
		return item ? {
			item,
			qty: line.qty
		} : null;
	}).filter((line) => line !== null);
	const restaurant = lines[0]?.item.restaurant ?? null;
	const offers = restaurant ? offersFor(restaurant) : [];
	const quote = quoteLines(lines.map((line) => lineFromItem(line.item, line.qty)), offers, prefs.campus, couponId);
	async function checkSwiggy() {
		setChecking(true);
		try {
			const result = await swiggyStatus({ data: { probe: true } });
			setStatus(result);
		} catch {
			setStatus({
				mode: "demo",
				connected: false,
				detail: "The Swiggy check failed. Demo data stays in place."
			});
		} finally {
			setChecking(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange: setOpen,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, { className: "fixed inset-0 z-50 bg-ink/45" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "fixed inset-x-0 bottom-0 z-50 max-h-[88dvh] overflow-y-auto rounded-t-3xl bg-paper p-4 md:inset-y-0 md:right-0 md:left-auto md:w-full md:max-w-md md:rounded-none md:p-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
						className: "text-xs font-semibold tracking-widest text-muted uppercase",
						children: "Estimate cart"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
						className: "mt-1 text-3xl",
						children: restaurant ?? "Empty"
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogClose, {
						className: "grid size-11 shrink-0 place-items-center rounded-full bg-surface shadow-card",
						"aria-label": "Close cart",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
					})]
				}),
				lines.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-muted",
					children: "Add a plate to see whether a demo coupon survives the fees."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-4 grid gap-3",
						children: lines.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block font-semibold",
								children: line.item.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-sm text-muted",
								children: ["Menu ", rupee(line.item.price)]
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "chip size-11 px-0",
										"aria-label": `Less ${line.item.name}`,
										onClick: () => setQty(line.item.id, line.qty - 1),
										children: "−"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "w-4 text-center tabular-nums",
										children: line.qty
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "chip size-11 px-0",
										"aria-label": `More ${line.item.name}`,
										onClick: () => setQty(line.item.id, line.qty + 1),
										children: "+"
									})
								]
							})]
						}, line.item.id))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "field-label",
								children: "Coupon check"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "chip",
									"aria-pressed": couponId === null,
									onClick: () => setCouponId(null),
									children: "Best estimate"
								}), offers.map((offer) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "chip",
									"aria-pressed": couponId === offer.id,
									onClick: () => setCouponId(offer.id),
									children: offer.code ?? offer.label
								}, offer.id))]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm text-muted",
								children: quote.couponReason
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Breakdown, { quote })
					}),
					quote.serves > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 text-sm text-muted",
						children: [
							"About ",
							rupee(quote.perPerson),
							" a person across ",
							quote.serves,
							" illustrated portions."
						]
					}) : null
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 grid gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "btn btn-primary",
						onClick: () => {
							toast("No order was placed. Live checkout needs a Swiggy cart total.");
							checkSwiggy();
						},
						disabled: checking,
						children: checking ? "Checking Swiggy…" : "Try Swiggy cart"
					}), lines.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "btn btn-ghost",
						onClick: clearCart,
						children: "Clear estimate"
					}) : null]
				}),
				status ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm text-muted",
					children: status.detail
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-xs text-muted",
					children: "This cart is an estimate. Swiggy’s get_food_cart.to_pay is the only actual payable, and it is not connected."
				})
			]
		})] })
	});
}
function useHydrated() {
	const [ready, setReady] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		let live = true;
		useSmartBite.persist.rehydrate().finally(() => {
			if (live) setReady(true);
		});
		return () => {
			live = false;
		};
	}, []);
	return ready;
}
var NAV = [
	{
		to: "/",
		label: "Home",
		icon: House,
		exact: true
	},
	{
		to: "/plan",
		label: "Plan",
		icon: SlidersHorizontal,
		exact: false
	},
	{
		to: "/bites",
		label: "Deals",
		icon: Tag,
		exact: false
	},
	{
		to: "/ask",
		label: "Ask",
		icon: MessageCircle,
		exact: false
	}
];
function Shell({ children }) {
	const ready = useHydrated();
	const prefs = useSmartBite((state) => state.prefs);
	const cart = useSmartBite((state) => state.cart);
	const setCartOpen = useSmartBite((state) => state.setCartOpen);
	const path = useRouterState({ select: (state) => state.location.pathname });
	const count = cart.reduce((sum, line) => sum + line.qty, 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-dvh",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-ink/10 bg-paper px-5 py-6 md:flex",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/",
						className: "block",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-3xl leading-none",
							children: "SmartBite"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-muted",
							children: "Escape the mess. Not your budget."
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
						className: "mt-10 flex flex-col gap-1",
						children: NAV.map((item) => {
							const active = item.exact ? path === item.to : path.startsWith(item.to);
							const Icon = item.icon;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: item.to,
								className: `flex min-h-11 items-center gap-3 rounded-full px-3 text-sm font-semibold ${active ? "bg-ink text-paper" : "text-ink"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
									className: "size-4",
									"aria-hidden": true
								}), item.label]
							}, item.to);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "btn btn-ghost mt-4",
						onClick: () => setCartOpen(true),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingBag, {
								className: "size-4",
								"aria-hidden": true
							}),
							"Cart ",
							count > 0 ? count : ""
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-auto text-sm text-muted",
						children: ready && prefs ? `${rupee(prefs.budget)} · ${prefs.campus}` : "Demo deals, priced with fees."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "md:pl-60",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "sticky top-0 z-30 flex items-center justify-between gap-2 bg-paper/90 px-4 py-3 backdrop-blur md:hidden",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/",
						className: "font-display text-2xl leading-none",
						children: "SmartBite"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [ready && prefs ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/plan",
							className: "chip min-h-11 px-3 text-sm",
							children: rupee(prefs.budget)
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/plan",
							className: "btn btn-primary min-h-10 px-3 text-sm",
							children: "Budget"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "chip min-h-11 px-3",
							"aria-label": "Open estimate cart",
							onClick: () => setCartOpen(true),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingBag, {
								className: "size-4",
								"aria-hidden": true
							}), count > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tabular-nums",
								children: count
							}) : null]
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
					className: "mx-auto w-full min-w-0 max-w-5xl px-4 pt-2 pb-28 md:px-8 md:pt-8 md:pb-16",
					children
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
				className: "fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-paper md:hidden",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "grid grid-cols-4",
					children: NAV.map((item) => {
						const active = item.exact ? path === item.to : path.startsWith(item.to);
						const Icon = item.icon;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: item.to,
							className: `flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-semibold ${active ? "text-chili" : "text-muted"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
								className: "size-5",
								"aria-hidden": true
							}), item.label]
						}) }, item.to);
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartSheet, {})
		]
	});
}
var styles_default = "/assets/styles-CCkA4680.css";
var APP_NAME = "SmartBite";
var Route$4 = createRootRoute({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1"
			},
			{ title: APP_NAME },
			{
				name: "description",
				content: "Escape the mess. Not your budget. Student food deals with the fees included."
			},
			{
				name: "theme-color",
				content: "#F6F1E7"
			}
		],
		links: [
			{
				rel: "icon",
				type: "image/svg+xml",
				href: "/favicon.svg"
			},
			{
				rel: "stylesheet",
				href: styles_default
			},
			{
				rel: "preconnect",
				href: "https://fonts.googleapis.com"
			},
			{
				rel: "preconnect",
				href: "https://fonts.gstatic.com",
				crossOrigin: "anonymous"
			},
			{
				rel: "stylesheet",
				href: "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,560;0,9..144,650;1,9..144,560&family=Outfit:wght@400;500;600;700&display=swap"
			},
			{
				rel: "manifest",
				href: "/__grok/manifest.webmanifest"
			},
			{
				rel: "apple-touch-icon",
				href: "/__grok/icon-180.png"
			}
		]
	}),
	component: () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "en",
		suppressHydrationWarning: true,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("head", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PreviewHostBridge, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}) }) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster, {
				position: "top-center",
				toastOptions: { style: {
					background: "var(--color-surface)",
					color: "var(--color-ink)",
					border: "1px solid color-mix(in oklab, var(--color-ink) 12%, transparent)",
					fontFamily: "var(--font-sans)"
				} }
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})
		] })]
	})
});
var $$splitComponentImporter$3 = () => import("./routes-B2tzoQbi.mjs");
var Route$3 = createFileRoute("/")({ component: lazyRouteComponent($$splitComponentImporter$3, "component") });
var $$splitComponentImporter$2 = () => import("./ask-kF-r35zl.mjs");
var Route$2 = createFileRoute("/ask")({
	validateSearch: (search) => ({ q: typeof search.q === "string" ? search.q.slice(0, 180) : void 0 }),
	component: lazyRouteComponent($$splitComponentImporter$2, "component")
});
var $$splitComponentImporter$1 = () => import("./bites-DlML2EOC.mjs");
var Route$1 = createFileRoute("/bites")({
	validateSearch: (search) => ({
		restaurant: typeof search.restaurant === "string" ? search.restaurant.slice(0, 80) : void 0,
		category: DEAL_CATEGORIES.includes(search.category) ? search.category : void 0
	}),
	component: lazyRouteComponent($$splitComponentImporter$1, "component")
});
var $$splitComponentImporter = () => import("./plan-CdQXNGrn.mjs");
var Route = createFileRoute("/plan")({ component: lazyRouteComponent($$splitComponentImporter, "component") });
var rootRouteChildren = {
	IndexRoute: Route$3.update({
		id: "/",
		path: "/",
		getParentRoute: () => Route$4
	}),
	AskRoute: Route$2.update({
		id: "/ask",
		path: "/ask",
		getParentRoute: () => Route$4
	}),
	BitesRoute: Route$1.update({
		id: "/bites",
		path: "/bites",
		getParentRoute: () => Route$4
	}),
	PlanRoute: Route.update({
		id: "/plan",
		path: "/plan",
		getParentRoute: () => Route$4
	})
};
var routeTree = Route$4._addFileChildren(rootRouteChildren)._addFileTypes();
var router_exports = /* @__PURE__ */ __exportAll({ getRouter: () => getRouter });
function getRouter() {
	return createRouter({
		routeTree,
		rewrite: previewPathRewrite(),
		defaultErrorComponent: AppErrorComponent
	});
}
export { Breakdown as C, restaurants as S, quoteLines as _, CAMPUSES as a, itemById as b, DEFAULT_PREFS as c, MEAL_TIMES as d, PRIORITIES as f, lineFromItem as g, createSsrRpc as h, useHydrated as i, DEMO_DISCLAIMER as l, useSmartBite as m, Route$1 as n, CUISINES as o, SPICES as p, Route$2 as r, DEAL_CATEGORIES as s, router_exports as t, DIETS as u, MENU as v, rupee as w, offersFor as x, OFFERS as y };
