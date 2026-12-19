import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { MealCard } from "@/components/meal-card";
import { MealDialog } from "@/components/meal-dialog";
import { restaurants } from "@/lib/catalog";
import { rankMeals, sortRows, type DealRow } from "@/lib/recommend";
import { useSmartBite } from "@/lib/store";
import {
  CAMPUSES,
  CUISINES,
  DEFAULT_PREFS,
  DIETS,
  MEAL_TIMES,
  type Campus,
  type Cuisine,
  type Diet,
  type MealTime,
  type Preferences,
  DEMO_DISCLAIMER,
} from "@/lib/types";
import { useHydrated } from "@/lib/use-hydrated";
import { rupee } from "@/lib/utils";

const BUDGETS = [99, 149, 199];

export function HomeView() {
  const ready = useHydrated();
  const saved = useSmartBite((state) => state.prefs);
  const setPrefs = useSmartBite((state) => state.setPrefs);
  const navigate = useNavigate();
  const [draft, setDraft] = useState<Preferences>(DEFAULT_PREFS);
  const [openId, setOpenId] = useState<string | null>(null);
  const [more, setMore] = useState(false);

  useEffect(() => {
    if (ready && saved) setDraft(saved);
  }, [ready, saved]);

  const board = rankMeals(draft);
  const within = board.picks;
  const offered = within.filter(
    (row) => row.quote.considered !== null || (row.item.originalPrice ?? 0) > row.item.price,
  );
  const spotlight = (offered.length > 0 ? offered : within.length > 0 ? within : board.rows).slice(0, 3);
  const groupPool = board.rows.filter((row) => row.item.serves >= 2);
  const groupInside = groupPool.filter((row) => row.overBy === 0);
  const groups = sortRows(groupInside.length > 0 ? groupInside : groupPool, "payable").slice(0, 2);
  const kitchens = restaurants()
    .map((kitchen) => {
      const plates = board.rows.filter((row) => row.item.restaurant === kitchen.name);
      const best = [...plates].sort((a, b) => a.quote.estimatedTotal - b.quote.estimatedTotal)[0];
      return best ? { ...kitchen, best } : null;
    })
    .filter((row): row is NonNullable<typeof row> => row !== null)
    .sort((a, b) => a.best.quote.estimatedTotal - b.best.quote.estimatedTotal)
    .slice(0, 4);

  function escape() {
    setPrefs(draft);
    void navigate({ to: "/bites" });
  }

  return (
    <div className="grid min-w-0 gap-10">
      <p className="text-xs text-muted">{DEMO_DISCLAIMER}</p>
      <section>
        <p className="text-xs font-semibold tracking-widest text-muted uppercase">For students leaving the mess</p>
        <h1 className="mt-3 text-4xl leading-none md:text-6xl">
          Escape the mess.
          <span className="mt-2 block text-chili italic">Not your budget.</span>
        </h1>
        <p className="mt-4 max-w-xl text-lg text-muted">
          Find a plate you actually want, then see the estimated payable with the coupon rules and the fees. The menu sticker is not the bill.
        </p>
      </section>

      <section className="card p-4 md:p-6">
        <p className="text-xs font-semibold tracking-widest text-chili uppercase">Mess escape mode</p>
        <h2 className="mt-2 text-3xl">Bad mess food today?</h2>
        <p className="mt-1 text-sm text-muted">Find something good without overspending. Results update as you tap.</p>
        <div className="mt-5">
          <p className="field-label">Maximum budget, estimated payable</p>
          <div className="flex flex-wrap gap-2">
            {BUDGETS.map((amount) => (
              <button
                key={amount}
                type="button"
                className="chip"
                aria-pressed={draft.budget === amount}
                onClick={() => setDraft({ ...draft, budget: amount })}
              >
                Under {rupee(amount)}
              </button>
            ))}
            <label className="chip">
              Custom
              <input
                aria-label="Custom budget"
                type="number"
                min={40}
                max={800}
                inputMode="numeric"
                value={draft.budget}
                onChange={(event) => {
                  const next = Number(event.target.value);
                  if (Number.isFinite(next)) setDraft({ ...draft, budget: Math.min(800, Math.max(40, Math.round(next))) });
                }}
                className="w-16 bg-transparent text-right tabular-nums outline-none"
              />
            </label>
          </div>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div>
            <p className="field-label">Food</p>
            <div className="flex flex-wrap gap-2">
              {DIETS.map((diet) => (
                <button
                  key={diet}
                  type="button"
                  className="chip capitalize"
                  aria-pressed={draft.diet === diet}
                  onClick={() => setDraft({ ...draft, diet: diet as Diet })}
                >
                  {diet}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="field-label">Meal</p>
            <div className="flex flex-wrap gap-2">
              {MEAL_TIMES.map((meal) => (
                <button
                  key={meal}
                  type="button"
                  className="chip capitalize"
                  aria-pressed={draft.mealTime === meal}
                  onClick={() => setDraft({ ...draft, mealTime: meal as MealTime })}
                >
                  {meal}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-4">
          <label className="field-label" htmlFor="home-campus">
            Campus area
          </label>
          <select
            id="home-campus"
            className="chip w-full appearance-none text-left md:w-auto"
            value={draft.campus}
            onChange={(event) => setDraft({ ...draft, campus: event.target.value as Campus })}
          >
            {CAMPUSES.map((campus) => (
              <option key={campus} value={campus}>
                {campus}
              </option>
            ))}
          </select>
        </div>
        <button type="button" className="mt-3 text-sm font-semibold text-muted underline" onClick={() => setMore((value) => !value)}>
          {more ? "Hide cuisine" : "Add a cuisine, optional"}
        </button>
        {more ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {CUISINES.map((cuisine) => {
              const on = draft.cuisines.includes(cuisine);
              return (
                <button
                  key={cuisine}
                  type="button"
                  className="chip"
                  aria-pressed={on}
                  onClick={() =>
                    setDraft({
                      ...draft,
                      cuisines: on
                        ? draft.cuisines.filter((item) => item !== cuisine)
                        : [...draft.cuisines, cuisine as Cuisine],
                    })
                  }
                >
                  {cuisine}
                </button>
              );
            })}
          </div>
        ) : null}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button type="button" className="btn btn-primary" onClick={escape}>
            Find an escape
            <ArrowRight className="size-4" aria-hidden />
          </button>
          <p className="text-sm text-muted">
            {within.length === 0
              ? "Nothing lands inside that ceiling after fees."
              : `${within.length} plates land inside ${rupee(draft.budget)} payable.`}
          </p>
        </div>
      </section>

      <section>
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-3xl">Best offers near you</h2>
            <p className="mt-1 text-sm text-muted">Ranked by how much food you get for the estimated payable, not by the loudest percent off.</p>
          </div>
          <Link to="/bites" className="btn btn-ghost shrink-0">
            All deals
          </Link>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {spotlight.map((row) => (
            <MealCard key={row.item.id} row={row} onOpen={setOpenId} />
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-3xl">Budget-friendly kitchens</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {kitchens.map((kitchen) => (
            <Link
              key={kitchen.name}
              to="/bites"
              search={{ restaurant: kitchen.name }}
              className="card flex items-center justify-between gap-3 px-4 py-4"
            >
              <span>
                <span className="block font-display text-2xl">{kitchen.name}</span>
                <span className="mt-1 block text-sm text-muted">
                  {kitchen.zone}
                  {kitchen.offer ? ` · ${kitchen.offer.label}` : " · no demo coupon"}
                </span>
              </span>
              <span className="text-right">
                <span className="block font-display text-2xl tabular-nums">{rupee(kitchen.best.quote.estimatedTotal)}</span>
                <span className="text-xs text-muted">from, est.</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {groups.length > 0 ? (
        <section>
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2 className="text-3xl">Combos and group deals</h2>
              <p className="mt-1 text-sm text-muted">Share boxes already on the demo board. Per-person price is the estimate split by portions.</p>
            </div>
            <Link to="/bites" search={{ category: "combos" }} className="btn btn-ghost shrink-0">
              Groups
            </Link>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {groups.map((row: DealRow) => (
              <MealCard key={row.item.id} row={row} onOpen={setOpenId} />
            ))}
          </div>
        </section>
      ) : null}

      <section className="ink-panel p-5 md:p-6">
        <p className="text-xs font-semibold tracking-widest text-chili uppercase">Deal assistant</p>
        <h2 className="mt-2 text-3xl text-paper">Ask which coupon actually wins.</h2>
        <p className="mt-2 max-w-xl text-paper/80">
          It only talks about plates and demo coupons on this board. It will not invent a code.
        </p>
        <Link to="/ask" className="btn btn-primary mt-5">
          Ask SmartBite
        </Link>
      </section>
      <MealDialog mealId={openId} rows={[...spotlight, ...groups]} onClose={() => setOpenId(null)} />
    </div>
  );
}
