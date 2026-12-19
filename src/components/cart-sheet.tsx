import * as Dialog from "@radix-ui/react-dialog";
import { useState } from "react";
import { X } from "lucide-react";
import { toast } from "sonner";
import { Breakdown } from "@/components/price-block";
import { itemById, offersFor } from "@/lib/catalog";
import { lineFromItem, quoteLines } from "@/lib/pricing";
import { swiggyStatus, type SwiggyStatus } from "@/lib/swiggy";
import { useSmartBite } from "@/lib/store";
import { DEFAULT_PREFS } from "@/lib/types";
import { rupee } from "@/lib/utils";

export function CartSheet() {
  const open = useSmartBite((state) => state.cartOpen);
  const setOpen = useSmartBite((state) => state.setCartOpen);
  const cart = useSmartBite((state) => state.cart);
  const couponId = useSmartBite((state) => state.couponId);
  const setCouponId = useSmartBite((state) => state.setCouponId);
  const setQty = useSmartBite((state) => state.setQty);
  const clearCart = useSmartBite((state) => state.clearCart);
  const prefs = useSmartBite((state) => state.prefs) ?? DEFAULT_PREFS;
  const [status, setStatus] = useState<SwiggyStatus | null>(null);
  const [checking, setChecking] = useState(false);

  const lines = cart
    .map((line) => {
      const item = itemById(line.itemId);
      return item ? { item, qty: line.qty } : null;
    })
    .filter((line): line is { item: NonNullable<ReturnType<typeof itemById>>; qty: number } => line !== null);
  const restaurant = lines[0]?.item.restaurant ?? null;
  const offers = restaurant ? offersFor(restaurant) : [];
  const quote = quoteLines(
    lines.map((line) => lineFromItem(line.item, line.qty)),
    offers,
    prefs.campus,
    couponId,
  );

  async function checkSwiggy() {
    setChecking(true);
    try {
      const result = await swiggyStatus({ data: { probe: true } });
      setStatus(result);
    } catch {
      setStatus({
        mode: "demo",
        connected: false,
        detail: "The Swiggy check failed. Demo data stays in place.",
      });
    } finally {
      setChecking(false);
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/45" />
        <Dialog.Content className="fixed inset-x-0 bottom-0 z-50 max-h-[88dvh] overflow-y-auto rounded-t-3xl bg-paper p-4 md:inset-y-0 md:right-0 md:left-auto md:w-full md:max-w-md md:rounded-none md:p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <Dialog.Description className="text-xs font-semibold tracking-widest text-muted uppercase">
                Estimate cart
              </Dialog.Description>
              <Dialog.Title className="mt-1 text-3xl">{restaurant ?? "Empty"}</Dialog.Title>
            </div>
            <Dialog.Close className="grid size-11 shrink-0 place-items-center rounded-full bg-surface shadow-card" aria-label="Close cart">
              <X className="size-4" />
            </Dialog.Close>
          </div>
          {lines.length === 0 ? (
            <p className="mt-4 text-muted">Add a plate to see whether a demo coupon survives the fees.</p>
          ) : (
            <>
              <ul className="mt-4 grid gap-3">
                {lines.map((line) => (
                  <li key={line.item.id} className="flex items-center justify-between gap-3">
                    <span>
                      <span className="block font-semibold">{line.item.name}</span>
                      <span className="text-sm text-muted">Menu {rupee(line.item.price)}</span>
                    </span>
                    <span className="flex items-center gap-2">
                      <button type="button" className="chip size-11 px-0" aria-label={`Less ${line.item.name}`} onClick={() => setQty(line.item.id, line.qty - 1)}>
                        −
                      </button>
                      <span className="w-4 text-center tabular-nums">{line.qty}</span>
                      <button type="button" className="chip size-11 px-0" aria-label={`More ${line.item.name}`} onClick={() => setQty(line.item.id, line.qty + 1)}>
                        +
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-4">
                <p className="field-label">Coupon check</p>
                <div className="flex flex-wrap gap-2">
                  <button type="button" className="chip" aria-pressed={couponId === null} onClick={() => setCouponId(null)}>
                    Best estimate
                  </button>
                  {offers.map((offer) => (
                    <button
                      key={offer.id}
                      type="button"
                      className="chip"
                      aria-pressed={couponId === offer.id}
                      onClick={() => setCouponId(offer.id)}
                    >
                      {offer.code ?? offer.label}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-sm text-muted">{quote.couponReason}</p>
              </div>
              <div className="mt-4">
                <Breakdown quote={quote} />
              </div>
              {quote.serves > 1 ? (
                <p className="mt-2 text-sm text-muted">About {rupee(quote.perPerson)} a person across {quote.serves} illustrated portions.</p>
              ) : null}
            </>
          )}
          <div className="mt-4 grid gap-2">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                toast("No order was placed. Live checkout needs a Swiggy cart total.");
                void checkSwiggy();
              }}
              disabled={checking}
            >
              {checking ? "Checking Swiggy…" : "Try Swiggy cart"}
            </button>
            {lines.length > 0 ? (
              <button type="button" className="btn btn-ghost" onClick={clearCart}>
                Clear estimate
              </button>
            ) : null}
          </div>
          {status ? <p className="mt-3 text-sm text-muted">{status.detail}</p> : (
            <p className="mt-3 text-xs text-muted">
              This cart is an estimate. Swiggy’s get_food_cart.to_pay is the only actual payable, and it is not connected.
            </p>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
