import { r as __toESM } from "../_runtime.mjs";
import { o as require_jsx_runtime, s as require_react } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { b as useNavigate, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { f as ArrowRight } from "../_libs/lucide-react.mjs";
import { n as MealDialog, t as MealCard } from "./meal-dialog-C-5-EKrB.mjs";
import { S as restaurants, a as CAMPUSES, c as DEFAULT_PREFS, d as MEAL_TIMES, i as useHydrated, l as DEMO_DISCLAIMER, m as useSmartBite, o as CUISINES, u as DIETS, w as rupee } from "./router-VEaQ2Nv3.mjs";
import { i as rankMeals, o as sortRows } from "./recommend-BqFY3seo.mjs";
// node_modules/.nitro/vite/services/ssr/assets/routes-B2tzoQbi.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var BUDGETS = [
	99,
	149,
	199
];
function HomeView() {
	const ready = useHydrated();
	const saved = useSmartBite((state) => state.prefs);
	const setPrefs = useSmartBite((state) => state.setPrefs);
	const navigate = useNavigate();
	const [draft, setDraft] = (0, import_react.useState)(DEFAULT_PREFS);
	const [openId, setOpenId] = (0, import_react.useState)(null);
	const [more, setMore] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (ready && saved) setDraft(saved);
	}, [ready, saved]);
	const board = rankMeals(draft);
	const within = board.picks;
	const offered = within.filter((row) => row.quote.considered !== null || (row.item.originalPrice ?? 0) > row.item.price);
	const spotlight = (offered.length > 0 ? offered : within.length > 0 ? within : board.rows).slice(0, 3);
	const groupPool = board.rows.filter((row) => row.item.serves >= 2);
	const groupInside = groupPool.filter((row) => row.overBy === 0);
	const groups = sortRows(groupInside.length > 0 ? groupInside : groupPool, "payable").slice(0, 2);
	const kitchens = restaurants().map((kitchen) => {
		const best = [...board.rows.filter((row) => row.item.restaurant === kitchen.name)].sort((a, b) => a.quote.estimatedTotal - b.quote.estimatedTotal)[0];
		return best ? {
			...kitchen,
			best
		} : null;
	}).filter((row) => row !== null).sort((a, b) => a.best.quote.estimatedTotal - b.best.quote.estimatedTotal).slice(0, 4);
	function escape() {
		setPrefs(draft);
		navigate({ to: "/bites" });
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid min-w-0 gap-10",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted",
				children: DEMO_DISCLAIMER
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-semibold tracking-widest text-muted uppercase",
					children: "For students leaving the mess"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
					className: "mt-3 text-4xl leading-none md:text-6xl",
					children: ["Escape the mess.", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-2 block text-chili italic",
						children: "Not your budget."
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 max-w-xl text-lg text-muted",
					children: "Find a plate you actually want, then see the estimated payable with the coupon rules and the fees. The menu sticker is not the bill."
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "card p-4 md:p-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold tracking-widest text-chili uppercase",
						children: "Mess escape mode"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-2 text-3xl",
						children: "Bad mess food today?"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: "Find something good without overspending. Results update as you tap."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "field-label",
							children: "Maximum budget, estimated payable"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2",
							children: [BUDGETS.map((amount) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "chip",
								"aria-pressed": draft.budget === amount,
								onClick: () => setDraft({
									...draft,
									budget: amount
								}),
								children: ["Under ", rupee(amount)]
							}, amount)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "chip",
								children: ["Custom", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									"aria-label": "Custom budget",
									type: "number",
									min: 40,
									max: 800,
									inputMode: "numeric",
									value: draft.budget,
									onChange: (event) => {
										const next = Number(event.target.value);
										if (Number.isFinite(next)) setDraft({
											...draft,
											budget: Math.min(800, Math.max(40, Math.round(next)))
										});
									},
									className: "w-16 bg-transparent text-right tabular-nums outline-none"
								})]
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 grid gap-4 md:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "field-label",
							children: "Food"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-2",
							children: DIETS.map((diet) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "chip capitalize",
								"aria-pressed": draft.diet === diet,
								onClick: () => setDraft({
									...draft,
									diet
								}),
								children: diet
							}, diet))
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "field-label",
							children: "Meal"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-2",
							children: MEAL_TIMES.map((meal) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "chip capitalize",
								"aria-pressed": draft.mealTime === meal,
								onClick: () => setDraft({
									...draft,
									mealTime: meal
								}),
								children: meal
							}, meal))
						})] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "field-label",
							htmlFor: "home-campus",
							children: "Campus area"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							id: "home-campus",
							className: "chip w-full appearance-none text-left md:w-auto",
							value: draft.campus,
							onChange: (event) => setDraft({
								...draft,
								campus: event.target.value
							}),
							children: CAMPUSES.map((campus) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: campus,
								children: campus
							}, campus))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "mt-3 text-sm font-semibold text-muted underline",
						onClick: () => setMore((value) => !value),
						children: more ? "Hide cuisine" : "Add a cuisine, optional"
					}),
					more ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3 flex flex-wrap gap-2",
						children: CUISINES.map((cuisine) => {
							const on = draft.cuisines.includes(cuisine);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "chip",
								"aria-pressed": on,
								onClick: () => setDraft({
									...draft,
									cuisines: on ? draft.cuisines.filter((item) => item !== cuisine) : [...draft.cuisines, cuisine]
								}),
								children: cuisine
							}, cuisine);
						})
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-5 flex flex-wrap items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "btn btn-primary",
							onClick: escape,
							children: ["Find an escape", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {
								className: "size-4",
								"aria-hidden": true
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted",
							children: within.length === 0 ? "Nothing lands inside that ceiling after fees." : `${within.length} plates land inside ${rupee(draft.budget)} payable.`
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-end justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-3xl",
					children: "Best offers near you"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted",
					children: "Ranked by how much food you get for the estimated payable, not by the loudest percent off."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/bites",
					className: "btn btn-ghost shrink-0",
					children: "All deals"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4 grid gap-4 md:grid-cols-3",
				children: spotlight.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MealCard, {
					row,
					onOpen: setOpenId
				}, row.item.id))
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-3xl",
				children: "Budget-friendly kitchens"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4 grid gap-3 md:grid-cols-2",
				children: kitchens.map((kitchen) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/bites",
					search: { restaurant: kitchen.name },
					className: "card flex items-center justify-between gap-3 px-4 py-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block font-display text-2xl",
						children: kitchen.name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "mt-1 block text-sm text-muted",
						children: [kitchen.zone, kitchen.offer ? ` · ${kitchen.offer.label}` : " · no demo coupon"]
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-right",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block font-display text-2xl tabular-nums",
							children: rupee(kitchen.best.quote.estimatedTotal)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-muted",
							children: "from, est."
						})]
					})]
				}, kitchen.name))
			})] }),
			groups.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-end justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-3xl",
					children: "Combos and group deals"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted",
					children: "Share boxes already on the demo board. Per-person price is the estimate split by portions."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/bites",
					search: { category: "combos" },
					className: "btn btn-ghost shrink-0",
					children: "Groups"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4 grid gap-4 md:grid-cols-2",
				children: groups.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MealCard, {
					row,
					onOpen: setOpenId
				}, row.item.id))
			})] }) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "ink-panel p-5 md:p-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold tracking-widest text-chili uppercase",
						children: "Deal assistant"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-2 text-3xl text-paper",
						children: "Ask which coupon actually wins."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 max-w-xl text-paper/80",
						children: "It only talks about plates and demo coupons on this board. It will not invent a code."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/ask",
						className: "btn btn-primary mt-5",
						children: "Ask SmartBite"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MealDialog, {
				mealId: openId,
				rows: [...spotlight, ...groups],
				onClose: () => setOpenId(null)
			})
		]
	});
}
var SplitComponent = HomeView;
export { SplitComponent as component };
