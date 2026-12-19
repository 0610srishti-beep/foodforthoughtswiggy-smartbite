import type { Quote } from "@/lib/pricing";
import { rupee } from "@/lib/utils";

export function PriceBlock({ quote, large = false }: { quote: Quote; large?: boolean }) {
  return (
    <div>
      <p className={large ? "font-display text-4xl tabular-nums" : "font-display text-2xl tabular-nums"}>
        {rupee(quote.estimatedTotal)}
        <span className="ml-2 align-middle font-sans text-xs font-semibold tracking-widest text-muted uppercase">
          est. payable
        </span>
      </p>
      <p className="mt-1 text-sm text-muted">
        Menu {rupee(quote.itemSubtotal)}
        {quote.strikeSubtotal > quote.itemSubtotal ? ` · strike ${rupee(quote.strikeSubtotal)}` : ""}
        {quote.couponDiscount > 0 ? ` · coupon −${rupee(quote.couponDiscount)}` : ""}
        {` · fees ${rupee(quote.delivery + quote.platformFee + quote.packaging + quote.tax)}`}
      </p>
    </div>
  );
}

export function Breakdown({ quote }: { quote: Quote }) {
  const lines: { label: string; value: string; mute?: boolean }[] = [
    { label: "Menu subtotal", value: rupee(quote.itemSubtotal) },
    {
      label: quote.coupon ? `Coupon ${quote.coupon.code ?? quote.coupon.label}` : "Coupon",
      value: quote.couponDiscount > 0 ? `−${rupee(quote.couponDiscount)}` : "Not applied",
      mute: quote.couponDiscount === 0,
    },
    { label: "Delivery, estimated", value: quote.delivery === 0 ? "₹0" : rupee(quote.delivery) },
    { label: "Platform fee, estimated", value: rupee(quote.platformFee) },
    { label: "Packaging, estimated", value: rupee(quote.packaging) },
    { label: "Tax, estimated", value: rupee(quote.tax) },
  ];
  return (
    <div className="card px-4 py-3">
      <dl className="grid gap-2 text-sm">
        {lines.map((line) => (
          <div key={line.label} className="flex items-baseline justify-between gap-3">
            <dt className={line.mute ? "text-muted" : ""}>{line.label}</dt>
            <dd className={`tabular-nums ${line.mute ? "text-muted" : "font-semibold"}`}>{line.value}</dd>
          </div>
        ))}
        <div className="flex items-baseline justify-between gap-3 border-t border-ink/10 pt-2">
          <dt className="font-semibold">Estimated payable</dt>
          <dd className="font-display text-2xl tabular-nums">{rupee(quote.estimatedTotal)}</dd>
        </div>
      </dl>
      <p className="mt-3 text-xs text-muted">{quote.disclaimer}</p>
      {quote.savings > 0 ? (
        <p className="mt-1 text-xs text-muted">
          About {rupee(quote.savings)} under the struck menu price plus full illustrative delivery. Not a verified saving.
        </p>
      ) : null}
    </div>
  );
}
