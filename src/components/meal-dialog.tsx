import * as Dialog from "@radix-ui/react-dialog";
import { useNavigate } from "@tanstack/react-router";
import { Heart, X } from "lucide-react";
import { toast } from "sonner";
import { Breakdown } from "@/components/price-block";
import { itemById, offersFor } from "@/lib/catalog";
import { rowFor, type DealRow } from "@/lib/recommend";
import { useSmartBite } from "@/lib/store";
import { DEFAULT_PREFS } from "@/lib/types";
import { rupee } from "@/lib/utils";

export function MealDialog({
  mealId,
  rows,
  onClose,
}: {
  mealId: string | null;
  rows: DealRow[];
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const prefs = useSmartBite((state) => state.prefs) ?? DEFAULT_PREFS;
  const item = itemById(mealId ?? "");
  const row = rows.find((entry) => entry.item.id === mealId) ?? (item ? rowFor(item, prefs) : null);
  const saved = useSmartBite((state) => (item ? state.shortlist.includes(item.id) : false));
  const toggle = useSmartBite((state) => state.toggleShortlist);
  const cart = useSmartBite((state) => state.cart);
  const addToCart = useSmartBite((state) => state.addToCart);
  const setCartOpen = useSmartBite((state) => state.setCartOpen);
  const plate = row?.item ?? item;
  const offers = plate ? offersFor(plate.restaurant) : [];

  return (
    <Dialog.Root open={plate !== null && mealId !== null} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/45" />
        <Dialog.Content className="fixed inset-x-0 bottom-0 z-50 max-h-[88dvh] overflow-y-auto rounded-t-3xl bg-paper p-4 md:inset-auto md:top-1/2 md:left-1/2 md:w-full md:max-w-lg md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-3xl md:p-5">
          {plate && row ? (
            <>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <Dialog.Description className="text-xs font-semibold tracking-widest text-muted uppercase">
                    {plate.restaurant} · {plate.zone}
                  </Dialog.Description>
                  <Dialog.Title className="mt-1 text-3xl">{plate.name}</Dialog.Title>
                </div>
                <Dialog.Close className="grid size-11 shrink-0 place-items-center rounded-full bg-surface shadow-card" aria-label="Close">
                  <X className="size-4" />
                </Dialog.Close>
              </div>
              <img src={plate.image} alt="" className="plate mt-4 rounded-2xl" />
              <div className="mt-4">
                <Breakdown quote={row.quote} />
              </div>
              <p className="mt-3 text-sm text-muted">{row.quote.couponReason}</p>
              {offers.length > 0 ? (
                <ul className="mt-3 grid gap-2">
                  {offers.map((offer) => (
                    <li key={offer.id} className="card px-3 py-3 text-sm">
                      <p className="font-semibold">
                        {offer.label}
                        {offer.code ? ` · ${offer.code}` : " · no code"}
                      </p>
                      <p className="mt-1 text-muted">{offer.detail}</p>
                      <ul className="mt-2 grid gap-1 text-xs text-muted">
                        {offer.restrictions.map((rule) => (
                          <li key={rule}>{rule}</li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-muted">No demo coupon on this restaurant. The payable figure is still menu plus estimated fees.</p>
              )}
              <p className="mt-4 text-sm">
                <span className="font-semibold">On the plate. </span>
                {plate.includes} Illustrative notes: about {plate.calories} kcal and {plate.protein}g protein. Not a lab label.
              </p>
              {plate.serves > 1 ? (
                <p className="mt-2 text-sm">
                  Illustrated for {plate.serves}. About {rupee(row.quote.perPerson)} a person on this estimate.
                </p>
              ) : null}
              <div className="mt-5 grid gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    const current = cart[0] ? itemById(cart[0].itemId)?.restaurant ?? null : null;
                    const mode = addToCart(plate.id, plate.restaurant, current);
                    toast(mode === "replaced" ? "Started a new restaurant cart." : "Added to the estimate cart.");
                    onClose();
                    setCartOpen(true);
                  }}
                >
                  Add to estimate cart
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => {
                    toggle(plate.id);
                    toast(saved ? "Removed from saved" : "Saved");
                  }}
                >
                  <Heart className={`size-4 ${saved ? "fill-chili text-chili" : ""}`} aria-hidden />
                  {saved ? "Saved" : "Save"}
                </button>
                <button
                  type="button"
                  className="btn btn-ghost sm:col-span-2"
                  onClick={() => {
                    onClose();
                    void navigate({
                      to: "/ask",
                      search: {
                        q: `Does a coupon actually lower ${plate.name} from ${plate.restaurant}, and what is the estimated payable?`,
                      },
                    });
                  }}
                >
                  Ask about this deal
                </button>
              </div>
            </>
          ) : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
