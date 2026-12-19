import { Clock, Heart, Users } from "lucide-react";
import { toast } from "sonner";
import type { DealRow } from "@/lib/recommend";
import { itemById } from "@/lib/catalog";
import { useSmartBite } from "@/lib/store";
import { rupee } from "@/lib/utils";

const DIET_LABEL = { veg: "Veg", egg: "Egg", "non-veg": "Non-veg" } as const;

export function MealCard({ row, onOpen }: { row: DealRow; onOpen: (id: string) => void }) {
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

  return (
    <article className="card overflow-hidden">
      <div className="relative">
        <button type="button" onClick={() => onOpen(item.id)} className="block w-full text-left">
          <img src={item.image} alt={item.name} className="plate" />
        </button>
        <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-surface px-2.5 py-1 text-xs font-semibold">
          <span className={`size-2 rounded-full ${item.diet === "non-veg" ? "bg-chili" : "bg-ink"}`} aria-hidden />
          {DIET_LABEL[item.diet]}
        </span>
        <button
          type="button"
          aria-pressed={saved}
          aria-label={saved ? `Remove ${item.name} from saved` : `Save ${item.name}`}
          className="absolute top-3 right-3 grid size-11 place-items-center rounded-full bg-surface text-ink shadow-card"
          onClick={() => {
            toggle(item.id);
            toast(saved ? "Removed from saved" : "Saved");
          }}
        >
          <Heart className={`size-4 ${saved ? "fill-chili text-chili" : ""}`} aria-hidden />
        </button>
        {offer ? (
          <span className="absolute bottom-3 left-3 max-w-[70%] truncate rounded-full bg-chili px-2.5 py-1 text-xs font-semibold text-ink">
            {offer.label}
            {quote.couponState === "below-minimum" ? " · not yet" : ""}
          </span>
        ) : null}
      </div>
      <div className="px-4 py-4">
        <button type="button" onClick={() => onOpen(item.id)} className="block w-full text-left">
          <p className="text-xs font-semibold tracking-widest text-muted uppercase">{item.restaurant}</p>
          <h3 className="mt-1 text-2xl leading-tight">{item.name}</h3>
          <p className="mt-2 text-sm text-muted">{row.why}</p>
          <p className="mt-3 font-display text-3xl tabular-nums">
            {rupee(quote.estimatedTotal)}
            <span className="ml-2 align-middle font-sans text-xs font-semibold tracking-widest text-muted uppercase">
              est. payable
            </span>
          </p>
          <p className="mt-1 text-sm text-muted">
            Menu {rupee(item.price)}
            {item.originalPrice ? <span className="ml-2 line-through">{rupee(item.originalPrice)}</span> : null}
            {item.serves > 1 ? ` · ${rupee(quote.perPerson)} each` : ""}
          </p>
          <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
            <span className="inline-flex items-center gap-1">
              <Clock className="size-3.5" aria-hidden />
              <span className="tabular-nums">{row.minutes} min</span>
            </span>
            <span className="tabular-nums" title="Illustrative demo score, not a Swiggy rating">
              {item.rating.toFixed(1)} demo
            </span>
            {item.serves > 1 ? (
              <span className="inline-flex items-center gap-1">
                <Users className="size-3.5" aria-hidden />
                For {item.serves}
              </span>
            ) : null}
          </p>
        </button>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button type="button" className="btn btn-primary" onClick={add}>
            Add
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => onOpen(item.id)}>
            Price breakdown
          </button>
        </div>
      </div>
    </article>
  );
}
