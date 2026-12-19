import { C as Breakdown, b as itemById, c as DEFAULT_PREFS, m as useSmartBite, w as rupee, x as offersFor } from "./router-VEaQ2Nv3.mjs";
import { a as rowFor } from "./recommend-BqFY3seo.mjs";
import { b as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { d as Clock, n as Users, t as X, u as Heart } from "../_libs/lucide-react.mjs";
import { a as DialogOverlay, i as DialogDescription, n as DialogClose, o as DialogPortal, r as DialogContent, s as DialogTitle, t as Dialog } from "../_libs/@radix-ui/react-dialog+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
// node_modules/.nitro/vite/services/ssr/assets/meal-dialog-C-5-EKrB.js
var import_jsx_runtime = require_jsx_runtime();
var DIET_LABEL = {
	veg: "Veg",
	egg: "Egg",
	"non-veg": "Non-veg"
};
function MealCard({ row, onOpen }) {
	const saved = useSmartBite((state) => state.shortlist.includes(row.item.id));
	const toggle = useSmartBite((state) => state.toggleShortlist);
	const cart = useSmartBite((state) => state.cart);
	const addToCart = useSmartBite((state) => state.addToCart);
	const setCartOpen = useSmartBite((state) => state.setCartOpen);
	const { item, quote } = row;
	const offer = quote.coupon ?? quote.considered;
	function add() {
		const current = cart[0] ? itemById(cart[0].itemId)?.restaurant ?? null : null;
		const mode = addToCart(item.id, item.restaurant, current);
		toast(mode === "replaced" ? "Cart holds one restaurant. Started a new one." : "Added. This is still an estimate.");
		setCartOpen(true);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "card overflow-hidden",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => onOpen(item.id),
					className: "block w-full text-left",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: item.image,
						alt: item.name,
						className: "plate"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-surface px-2.5 py-1 text-xs font-semibold",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `size-2 rounded-full ${item.diet === "non-veg" ? "bg-chili" : "bg-ink"}`,
						"aria-hidden": true
					}), DIET_LABEL[item.diet]]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"aria-pressed": saved,
					"aria-label": saved ? `Remove ${item.name} from saved` : `Save ${item.name}`,
					className: "absolute top-3 right-3 grid size-11 place-items-center rounded-full bg-surface text-ink shadow-card",
					onClick: () => {
						toggle(item.id);
						toast(saved ? "Removed from saved" : "Saved");
					},
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {
						className: `size-4 ${saved ? "fill-chili text-chili" : ""}`,
						"aria-hidden": true
					})
				}),
				offer ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "absolute bottom-3 left-3 max-w-[70%] truncate rounded-full bg-chili px-2.5 py-1 text-xs font-semibold text-ink",
					children: [offer.label, quote.couponState === "below-minimum" ? " · not yet" : ""]
				}) : null
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "px-4 py-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => onOpen(item.id),
				className: "block w-full text-left",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold tracking-widest text-muted uppercase",
						children: item.restaurant
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "mt-1 text-2xl leading-tight",
						children: item.name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted",
						children: row.why
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-3 font-display text-3xl tabular-nums",
						children: [rupee(quote.estimatedTotal), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "ml-2 align-middle font-sans text-xs font-semibold tracking-widest text-muted uppercase",
							children: "est. payable"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-sm text-muted",
						children: [
							"Menu ",
							rupee(item.price),
							item.originalPrice ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ml-2 line-through",
								children: rupee(item.originalPrice)
							}) : null,
							item.serves > 1 ? ` · ${rupee(quote.perPerson)} each` : ""
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, {
									className: "size-3.5",
									"aria-hidden": true
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "tabular-nums",
									children: [row.minutes, " min"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "tabular-nums",
								title: "Illustrative demo score, not a Swiggy rating",
								children: [item.rating.toFixed(1), " demo"]
							}),
							item.serves > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, {
										className: "size-3.5",
										"aria-hidden": true
									}),
									"For ",
									item.serves
								]
							}) : null
						]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 grid grid-cols-2 gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "btn btn-primary",
					onClick: add,
					children: "Add"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "btn btn-ghost",
					onClick: () => onOpen(item.id),
					children: "Price breakdown"
				})]
			})]
		})]
	});
}
function MealDialog({ mealId, rows, onClose }) {
	const navigate = useNavigate();
	const prefs = useSmartBite((state) => state.prefs) ?? DEFAULT_PREFS;
	const item = itemById(mealId ?? "");
	const row = rows.find((entry) => entry.item.id === mealId) ?? (item ? rowFor(item, prefs) : null);
	const saved = useSmartBite((state) => item ? state.shortlist.includes(item.id) : false);
	const toggle = useSmartBite((state) => state.toggleShortlist);
	const cart = useSmartBite((state) => state.cart);
	const addToCart = useSmartBite((state) => state.addToCart);
	const setCartOpen = useSmartBite((state) => state.setCartOpen);
	const plate = row?.item ?? item;
	const offers = plate ? offersFor(plate.restaurant) : [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open: plate !== null && mealId !== null,
		onOpenChange: (open) => !open && onClose(),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, { className: "fixed inset-0 z-50 bg-ink/45" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogContent, {
			className: "fixed inset-x-0 bottom-0 z-50 max-h-[88dvh] overflow-y-auto rounded-t-3xl bg-paper p-4 md:inset-auto md:top-1/2 md:left-1/2 md:w-full md:max-w-lg md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-3xl md:p-5",
			children: plate && row ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogDescription, {
						className: "text-xs font-semibold tracking-widest text-muted uppercase",
						children: [
							plate.restaurant,
							" · ",
							plate.zone
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
						className: "mt-1 text-3xl",
						children: plate.name
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogClose, {
						className: "grid size-11 shrink-0 place-items-center rounded-full bg-surface shadow-card",
						"aria-label": "Close",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: plate.image,
					alt: "",
					className: "plate mt-4 rounded-2xl"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Breakdown, { quote: row.quote })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm text-muted",
					children: row.quote.couponReason
				}),
				offers.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-3 grid gap-2",
					children: offers.map((offer) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "card px-3 py-3 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-semibold",
								children: [offer.label, offer.code ? ` · ${offer.code}` : " · no code"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-muted",
								children: offer.detail
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "mt-2 grid gap-1 text-xs text-muted",
								children: offer.restrictions.map((rule) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: rule }, rule))
							})
						]
					}, offer.id))
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm text-muted",
					children: "No demo coupon on this restaurant. The payable figure is still menu plus estimated fees."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-4 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-semibold",
							children: "On the plate. "
						}),
						plate.includes,
						" Illustrative notes: about ",
						plate.calories,
						" kcal and ",
						plate.protein,
						"g protein. Not a lab label."
					]
				}),
				plate.serves > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-sm",
					children: [
						"Illustrated for ",
						plate.serves,
						". About ",
						rupee(row.quote.perPerson),
						" a person on this estimate."
					]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-5 grid gap-2 sm:grid-cols-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "btn btn-primary",
							onClick: () => {
								const current = cart[0] ? itemById(cart[0].itemId)?.restaurant ?? null : null;
								const mode = addToCart(plate.id, plate.restaurant, current);
								toast(mode === "replaced" ? "Started a new restaurant cart." : "Added to the estimate cart.");
								onClose();
								setCartOpen(true);
							},
							children: "Add to estimate cart"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "btn btn-ghost",
							onClick: () => {
								toggle(plate.id);
								toast(saved ? "Removed from saved" : "Saved");
							},
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {
								className: `size-4 ${saved ? "fill-chili text-chili" : ""}`,
								"aria-hidden": true
							}), saved ? "Saved" : "Save"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "btn btn-ghost sm:col-span-2",
							onClick: () => {
								onClose();
								navigate({
									to: "/ask",
									search: { q: `Does a coupon actually lower ${plate.name} from ${plate.restaurant}, and what is the estimated payable?` }
								});
							},
							children: "Ask about this deal"
						})
					]
				})
			] }) : null
		})] })
	});
}
export { MealDialog as n, MealCard as t };
