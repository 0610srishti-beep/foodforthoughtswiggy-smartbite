import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import * as Slider from "@radix-ui/react-slider";
import { rankMeals } from "@/lib/recommend";
import { useSmartBite } from "@/lib/store";
import {
  CAMPUSES,
  CUISINES,
  DEFAULT_PREFS,
  DIETS,
  MEAL_TIMES,
  PRIORITIES,
  SPICES,
  type Campus,
  type Cuisine,
  type Diet,
  type MealTime,
  type Preferences,
  type Priority,
  type Spice,
} from "@/lib/types";
import { useHydrated } from "@/lib/use-hydrated";
import { rupee } from "@/lib/utils";

const BUDGETS = [99, 149, 199];

const DIET_COPY: Record<Diet, string> = {
  veg: "No egg, no meat",
  egg: "Egg is fine",
  "non-veg": "Meat is fine",
  anything: "No diet filter",
};

export function PlanView() {
  const ready = useHydrated();
  const saved = useSmartBite((state) => state.prefs);
  const setPrefs = useSmartBite((state) => state.setPrefs);
  const navigate = useNavigate();
  const [draft, setDraft] = useState<Preferences>(DEFAULT_PREFS);
  const [advanced, setAdvanced] = useState(false);

  useEffect(() => {
    if (ready && saved) setDraft(saved);
  }, [ready, saved]);

  const board = rankMeals(draft);

  function toggleIn<T extends string>(list: T[], value: T): T[] {
    return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
  }

  function save() {
    setPrefs(draft);
    void navigate({ to: "/bites" });
  }

  return (
    <div className="mx-auto grid max-w-xl gap-8">
      <header>
        <p className="text-xs font-semibold tracking-widest text-muted uppercase">Plan</p>
        <h1 className="mt-2 text-4xl md:text-5xl">What can you actually pay?</h1>
        <p className="mt-2 text-sm text-muted">The ceiling is the estimated payable, after a demo coupon and illustrative fees.</p>
      </header>

      <section>
        <p className="font-display text-5xl tabular-nums md:text-6xl">{rupee(draft.budget)}</p>
        <div className="mt-4 flex flex-wrap gap-2">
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
        </div>
        <label className="field-label mt-4" htmlFor="budget">
          Custom ceiling
        </label>
        <Slider.Root
          id="budget"
          className="budget-range"
          min={50}
          max={400}
          step={10}
          value={[draft.budget]}
          onValueChange={(value) => setDraft({ ...draft, budget: value[0] ?? draft.budget })}
          aria-label="Budget in rupees"
        >
          <Slider.Track className="relative h-1.5 grow rounded-full bg-ink/15">
            <Slider.Range className="absolute h-full rounded-full bg-chili" />
          </Slider.Track>
          <Slider.Thumb aria-label="Budget" />
        </Slider.Root>
        <p className="mt-3 text-sm text-muted">
          {board.picks.length === 0
            ? "Nothing on the demo board stays inside that payable."
            : `${board.picks.length} plates fit this ceiling after fees.`}
        </p>
      </section>

      <section>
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
      </section>

      <section>
        <p className="field-label">Diet</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {DIETS.map((diet) => (
            <button
              key={diet}
              type="button"
              className="chip h-auto min-h-16 flex-col items-start px-3 py-2 text-left"
              aria-pressed={draft.diet === diet}
              onClick={() => setDraft({ ...draft, diet: diet as Diet })}
            >
              <span className="capitalize">{diet}</span>
              <span className={`text-xs font-medium ${draft.diet === diet ? "text-paper/75" : "text-muted"}`}>
                {DIET_COPY[diet]}
              </span>
            </button>
          ))}
        </div>
      </section>

      <section>
        <label className="field-label" htmlFor="campus">
          Where you are
        </label>
        <select
          id="campus"
          value={draft.campus}
          onChange={(event) => setDraft({ ...draft, campus: event.target.value as Campus })}
          className="chip w-full appearance-none text-left"
        >
          {CAMPUSES.map((campus) => (
            <option key={campus} value={campus}>
              {campus}
            </option>
          ))}
        </select>
        <p className="mt-2 text-sm text-muted">A different campus area adds a little to the illustrative delivery fee and about eight minutes.</p>
      </section>

      <button type="button" className="text-left text-sm font-semibold text-muted underline" onClick={() => setAdvanced((value) => !value)}>
        {advanced ? "Hide extra preferences" : "Cuisine, heat and priorities, optional"}
      </button>

      {advanced ? (
        <>
          <section>
            <p className="field-label">Cuisine</p>
            <div className="flex flex-wrap gap-2">
              {CUISINES.map((cuisine) => (
                <button
                  key={cuisine}
                  type="button"
                  className="chip"
                  aria-pressed={draft.cuisines.includes(cuisine)}
                  onClick={() => setDraft({ ...draft, cuisines: toggleIn(draft.cuisines, cuisine as Cuisine) })}
                >
                  {cuisine}
                </button>
              ))}
            </div>
          </section>
          <section>
            <p className="field-label">Heat</p>
            <div className="flex flex-wrap gap-2">
              {SPICES.map((spice) => (
                <button
                  key={spice}
                  type="button"
                  className="chip capitalize"
                  aria-pressed={draft.spice === spice}
                  onClick={() => setDraft({ ...draft, spice: spice as Spice })}
                >
                  {spice}
                </button>
              ))}
            </div>
          </section>
          <section>
            <p className="field-label">What matters</p>
            <div className="flex flex-wrap gap-2">
              {PRIORITIES.map((priority) => (
                <button
                  key={priority}
                  type="button"
                  className="chip capitalize"
                  aria-pressed={draft.priorities.includes(priority)}
                  onClick={() =>
                    setDraft({
                      ...draft,
                      priorities: toggleIn(draft.priorities, priority as Priority),
                    })
                  }
                >
                  {priority}
                </button>
              ))}
            </div>
          </section>
        </>
      ) : null}

      <div className="sticky bottom-20 z-20 md:bottom-4">
        <button type="button" className="btn btn-primary w-full" onClick={save}>
          Discover deals under {rupee(draft.budget)}
        </button>
      </div>
    </div>
  );
}
