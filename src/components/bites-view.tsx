import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { MealCard } from "@/components/meal-card";
import { MealDialog } from "@/components/meal-dialog";
import { CATEGORY_LABEL, categoryRows, matchMeals, sortRows, type DealRow } from "@/lib/recommend";
import { useSmartBite } from "@/lib/store";
import { DEAL_CATEGORIES, DEFAULT_PREFS, DEMO_DISCLAIMER, type DealCategory } from "@/lib/types";
import { useHydrated } from "@/lib/use-hydrated";
import { rupee } from "@/lib/utils";

type SortKey = "value" | "payable" | "savings" | "rating" | "fast";

const SORTS: { id: SortKey; label: string }[] = [
  { id: "value", label: "Best value" },
  { id: "payable", label: "Lowest payable" },
  { id: "savings", label: "Biggest est. saving" },
  { id: "rating", label: "Demo score" },
  { id: "fast", label: "Fastest" },
];

export function BitesView({
  restaurant,
  category,
}: {
  restaurant?: string;
  category?: DealCategory;
}) {
  const ready = useHydrated();
  const prefs = useSmartBite((state) => state.prefs);
  const shortlist = useSmartBite((state) => state.shortlist);
  const [sort, setSort] = useState<SortKey>("value");
  const [active, setActive] = useState<DealCategory>(category ?? "best");
  const [savedOnly, setSavedOnly] = useState(false);
  const [near, setNear] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const plan = prefs ?? DEFAULT_PREFS;

  const rows = useMemo(() => (ready ? matchMeals(plan) : []), [ready, plan]);
  const scoped = restaurant ? rows.filter((row) => row.item.restaurant === restaurant) : rows;
  const located = near && plan.campus !== "Anywhere" ? scoped.filter((row) => row.item.zone === plan.campus) : scoped;
  const available = DEAL_CATEGORIES.filter(
    (item) => item === "best" || categoryRows(located, item).length > 0,
  );
  const chosen = available.includes(active) ? active : "best";
  const filtered = sortRows(categoryRows(located, chosen), sort).filter(
    (row) => !savedOnly || shortlist.includes(row.item.id),
  );
  const stretch = chosen === "best" ? located.filter((row) => row.overBy > 0 && row.overBy <= 50).slice(0, 2) : [];

  if (!ready) {
    return (
      <div>
        <p className="text-xs font-semibold tracking-widest text-muted uppercase">Deals</p>
        <h1 className="mt-2 text-4xl">Reading your budget</h1>
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-widest text-muted uppercase">
            {plan.diet} · {plan.mealTime}
            {plan.campus !== "Anywhere" ? ` · ${plan.campus}` : ""}
            {!prefs ? " · assumed plan" : ""}
          </p>
          <h1 className="mt-2 text-4xl md:text-5xl">
            {restaurant ? restaurant : `Under ${rupee(plan.budget)}`}
          </h1>
          <p className="mt-2 max-w-xl text-sm text-muted">{DEMO_DISCLAIMER} Payable includes illustrative delivery, platform fee, packaging and tax.</p>
        </div>
        <Link to="/plan" className="btn btn-ghost">
          Edit budget
        </Link>
      </header>

      {restaurant ? (
        <Link to="/bites" className="text-sm font-semibold text-muted underline">
          Clear {restaurant}
        </Link>
      ) : null}

      <div className="min-w-0 overflow-x-auto pb-1">
        <div className="flex w-max gap-2">
          {available.map((item) => (
            <button
              key={item}
              type="button"
              className="chip shrink-0"
              aria-pressed={chosen === item}
              onClick={() => setActive(item)}
            >
              {CATEGORY_LABEL[item]}
            </button>
          ))}
          <button type="button" className="chip shrink-0" aria-pressed={savedOnly} onClick={() => setSavedOnly((value) => !value)}>
            Saved {shortlist.length > 0 ? shortlist.length : ""}
          </button>
          {plan.campus !== "Anywhere" ? (
            <button type="button" className="chip shrink-0" aria-pressed={near} onClick={() => setNear((value) => !value)}>
              This area
            </button>
          ) : null}
        </div>
      </div>

      <div className="min-w-0 overflow-x-auto pb-1">
        <div className="flex w-max gap-2">
          {SORTS.map((item) => (
            <button
              key={item.id}
              type="button"
              className="chip shrink-0"
              aria-pressed={sort === item.id}
              onClick={() => setSort(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <section className="card p-5">
          <h2 className="text-2xl">Nothing in this cut</h2>
          <p className="mt-2 text-muted">
            {located.length === 0
              ? "No demo plate matches this meal, diet and campus filter."
              : "Try Best deals, raise the ceiling, or clear a filter. A menu price inside the budget is not enough if fees push it over."}
          </p>
          {!prefs ? (
            <Link to="/plan" className="btn btn-primary mt-4">
              Set your own ceiling
            </Link>
          ) : null}
        </section>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((row: DealRow) => (
            <MealCard key={row.item.id} row={row} onOpen={setOpenId} />
          ))}
        </div>
      )}

      {stretch.length > 0 && !savedOnly ? (
        <section>
          <h2 className="text-2xl">Just over, still honest</h2>
          <p className="mt-1 text-sm text-muted">Shown because they are close. They do not fit the ceiling.</p>
          <div className="mt-3 grid gap-4 md:grid-cols-2">
            {stretch.map((row) => (
              <MealCard key={row.item.id} row={row} onOpen={setOpenId} />
            ))}
          </div>
        </section>
      ) : null}

      <MealDialog mealId={openId} rows={[...filtered, ...stretch]} onClose={() => setOpenId(null)} />
    </div>
  );
}
