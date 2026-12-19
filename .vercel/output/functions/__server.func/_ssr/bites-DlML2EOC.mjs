import { r as __toESM } from "../_runtime.mjs";
import { o as require_jsx_runtime, s as require_react } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as MealDialog, t as MealCard } from "./meal-dialog-C-5-EKrB.mjs";
import { n as categoryRows, o as sortRows, r as matchMeals, t as CATEGORY_LABEL } from "./recommend-BqFY3seo.mjs";
import { c as DEFAULT_PREFS, i as useHydrated, l as DEMO_DISCLAIMER, m as useSmartBite, n as Route$1, s as DEAL_CATEGORIES, w as rupee } from "./router-VEaQ2Nv3.mjs";
// node_modules/.nitro/vite/services/ssr/assets/bites-DlML2EOC.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var SORTS = [
	{
		id: "value",
		label: "Best value"
	},
	{
		id: "payable",
		label: "Lowest payable"
	},
	{
		id: "savings",
		label: "Biggest est. saving"
	},
	{
		id: "rating",
		label: "Demo score"
	},
	{
		id: "fast",
		label: "Fastest"
	}
];
function BitesView({ restaurant, category }) {
	const ready = useHydrated();
	const prefs = useSmartBite((state) => state.prefs);
	const shortlist = useSmartBite((state) => state.shortlist);
	const [sort, setSort] = (0, import_react.useState)("value");
	const [active, setActive] = (0, import_react.useState)(category ?? "best");
	const [savedOnly, setSavedOnly] = (0, import_react.useState)(false);
	const [near, setNear] = (0, import_react.useState)(false);
	const [openId, setOpenId] = (0, import_react.useState)(null);
	const plan = prefs ?? DEFAULT_PREFS;
	const rows = (0, import_react.useMemo)(() => ready ? matchMeals(plan) : [], [ready, plan]);
	const scoped = restaurant ? rows.filter((row) => row.item.restaurant === restaurant) : rows;
	const located = near && plan.campus !== "Anywhere" ? scoped.filter((row) => row.item.zone === plan.campus) : scoped;
	const available = DEAL_CATEGORIES.filter((item) => item === "best" || categoryRows(located, item).length > 0);
	const chosen = available.includes(active) ? active : "best";
	const filtered = sortRows(categoryRows(located, chosen), sort).filter((row) => !savedOnly || shortlist.includes(row.item.id));
	const stretch = chosen === "best" ? located.filter((row) => row.overBy > 0 && row.overBy <= 50).slice(0, 2) : [];
	if (!ready) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-xs font-semibold tracking-widest text-muted uppercase",
		children: "Deals"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
		className: "mt-2 text-4xl",
		children: "Reading your budget"
	})] });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex flex-wrap items-end justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs font-semibold tracking-widest text-muted uppercase",
						children: [
							plan.diet,
							" · ",
							plan.mealTime,
							plan.campus !== "Anywhere" ? ` · ${plan.campus}` : "",
							!prefs ? " · assumed plan" : ""
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-2 text-4xl md:text-5xl",
						children: restaurant ? restaurant : `Under ${rupee(plan.budget)}`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 max-w-xl text-sm text-muted",
						children: [DEMO_DISCLAIMER, " Payable includes illustrative delivery, platform fee, packaging and tax."]
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/plan",
					className: "btn btn-ghost",
					children: "Edit budget"
				})]
			}),
			restaurant ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/bites",
				className: "text-sm font-semibold text-muted underline",
				children: ["Clear ", restaurant]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "min-w-0 overflow-x-auto pb-1",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex w-max gap-2",
					children: [
						available.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "chip shrink-0",
							"aria-pressed": chosen === item,
							onClick: () => setActive(item),
							children: CATEGORY_LABEL[item]
						}, item)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "chip shrink-0",
							"aria-pressed": savedOnly,
							onClick: () => setSavedOnly((value) => !value),
							children: ["Saved ", shortlist.length > 0 ? shortlist.length : ""]
						}),
						plan.campus !== "Anywhere" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "chip shrink-0",
							"aria-pressed": near,
							onClick: () => setNear((value) => !value),
							children: "This area"
						}) : null
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "min-w-0 overflow-x-auto pb-1",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex w-max gap-2",
					children: SORTS.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "chip shrink-0",
						"aria-pressed": sort === item.id,
						onClick: () => setSort(item.id),
						children: item.label
					}, item.id))
				})
			}),
			filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "card p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-2xl",
						children: "Nothing in this cut"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-muted",
						children: located.length === 0 ? "No demo plate matches this meal, diet and campus filter." : "Try Best deals, raise the ceiling, or clear a filter. A menu price inside the budget is not enough if fees push it over."
					}),
					!prefs ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/plan",
						className: "btn btn-primary mt-4",
						children: "Set your own ceiling"
					}) : null
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-4 md:grid-cols-2",
				children: filtered.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MealCard, {
					row,
					onOpen: setOpenId
				}, row.item.id))
			}),
			stretch.length > 0 && !savedOnly ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-2xl",
					children: "Just over, still honest"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted",
					children: "Shown because they are close. They do not fit the ceiling."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3 grid gap-4 md:grid-cols-2",
					children: stretch.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MealCard, {
						row,
						onOpen: setOpenId
					}, row.item.id))
				})
			] }) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MealDialog, {
				mealId: openId,
				rows: [...filtered, ...stretch],
				onClose: () => setOpenId(null)
			})
		]
	});
}
function BitesPage() {
	const search = Route$1.useSearch();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BitesView, {
		restaurant: search.restaurant,
		category: search.category
	});
}
export { BitesPage as component };
