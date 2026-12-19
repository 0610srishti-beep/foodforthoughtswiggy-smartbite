import { r as __toESM } from "../_runtime.mjs";
import { o as require_jsx_runtime, s as require_react } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { b as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as rankMeals } from "./recommend-BqFY3seo.mjs";
import { a as CAMPUSES, c as DEFAULT_PREFS, d as MEAL_TIMES, f as PRIORITIES, i as useHydrated, m as useSmartBite, o as CUISINES, p as SPICES, u as DIETS, w as rupee } from "./router-VEaQ2Nv3.mjs";
import { i as SliderTrack, n as SliderRange, r as SliderThumb, t as Slider } from "../_libs/@radix-ui/react-slider+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/plan-CdQXNGrn.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var BUDGETS = [
	99,
	149,
	199
];
var DIET_COPY = {
	veg: "No egg, no meat",
	egg: "Egg is fine",
	"non-veg": "Meat is fine",
	anything: "No diet filter"
};
function PlanView() {
	const ready = useHydrated();
	const saved = useSmartBite((state) => state.prefs);
	const setPrefs = useSmartBite((state) => state.setPrefs);
	const navigate = useNavigate();
	const [draft, setDraft] = (0, import_react.useState)(DEFAULT_PREFS);
	const [advanced, setAdvanced] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (ready && saved) setDraft(saved);
	}, [ready, saved]);
	const board = rankMeals(draft);
	function toggleIn(list, value) {
		return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
	}
	function save() {
		setPrefs(draft);
		navigate({ to: "/bites" });
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto grid max-w-xl gap-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-semibold tracking-widest text-muted uppercase",
					children: "Plan"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-2 text-4xl md:text-5xl",
					children: "What can you actually pay?"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted",
					children: "The ceiling is the estimated payable, after a demo coupon and illustrative fees."
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-display text-5xl tabular-nums md:text-6xl",
					children: rupee(draft.budget)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4 flex flex-wrap gap-2",
					children: BUDGETS.map((amount) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "chip",
						"aria-pressed": draft.budget === amount,
						onClick: () => setDraft({
							...draft,
							budget: amount
						}),
						children: ["Under ", rupee(amount)]
					}, amount))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					className: "field-label mt-4",
					htmlFor: "budget",
					children: "Custom ceiling"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Slider, {
					id: "budget",
					className: "budget-range",
					min: 50,
					max: 400,
					step: 10,
					value: [draft.budget],
					onValueChange: (value) => setDraft({
						...draft,
						budget: value[0] ?? draft.budget
					}),
					"aria-label": "Budget in rupees",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SliderTrack, {
						className: "relative h-1.5 grow rounded-full bg-ink/15",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SliderRange, { className: "absolute h-full rounded-full bg-chili" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SliderThumb, { "aria-label": "Budget" })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm text-muted",
					children: board.picks.length === 0 ? "Nothing on the demo board stays inside that payable." : `${board.picks.length} plates fit this ceiling after fees.`
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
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
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "field-label",
				children: "Diet"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-2 sm:grid-cols-2",
				children: DIETS.map((diet) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "chip h-auto min-h-16 flex-col items-start px-3 py-2 text-left",
					"aria-pressed": draft.diet === diet,
					onClick: () => setDraft({
						...draft,
						diet
					}),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "capitalize",
						children: diet
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `text-xs font-medium ${draft.diet === diet ? "text-paper/75" : "text-muted"}`,
						children: DIET_COPY[diet]
					})]
				}, diet))
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					className: "field-label",
					htmlFor: "campus",
					children: "Where you are"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					id: "campus",
					value: draft.campus,
					onChange: (event) => setDraft({
						...draft,
						campus: event.target.value
					}),
					className: "chip w-full appearance-none text-left",
					children: CAMPUSES.map((campus) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: campus,
						children: campus
					}, campus))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted",
					children: "A different campus area adds a little to the illustrative delivery fee and about eight minutes."
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "text-left text-sm font-semibold text-muted underline",
				onClick: () => setAdvanced((value) => !value),
				children: advanced ? "Hide extra preferences" : "Cuisine, heat and priorities, optional"
			}),
			advanced ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "field-label",
					children: "Cuisine"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-2",
					children: CUISINES.map((cuisine) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "chip",
						"aria-pressed": draft.cuisines.includes(cuisine),
						onClick: () => setDraft({
							...draft,
							cuisines: toggleIn(draft.cuisines, cuisine)
						}),
						children: cuisine
					}, cuisine))
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "field-label",
					children: "Heat"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-2",
					children: SPICES.map((spice) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "chip capitalize",
						"aria-pressed": draft.spice === spice,
						onClick: () => setDraft({
							...draft,
							spice
						}),
						children: spice
					}, spice))
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "field-label",
					children: "What matters"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-2",
					children: PRIORITIES.map((priority) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "chip capitalize",
						"aria-pressed": draft.priorities.includes(priority),
						onClick: () => setDraft({
							...draft,
							priorities: toggleIn(draft.priorities, priority)
						}),
						children: priority
					}, priority))
				})] })
			] }) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sticky bottom-20 z-20 md:bottom-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "btn btn-primary w-full",
					onClick: save,
					children: ["Discover deals under ", rupee(draft.budget)]
				})
			})
		]
	});
}
var SplitComponent = PlanView;
export { SplitComponent as component };
