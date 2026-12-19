import type { ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { House, MessageCircle, ShoppingBag, SlidersHorizontal, Tag } from "lucide-react";
import { CartSheet } from "@/components/cart-sheet";
import { useHydrated } from "@/lib/use-hydrated";
import { useSmartBite } from "@/lib/store";
import { rupee } from "@/lib/utils";

const NAV = [
  { to: "/", label: "Home", icon: House, exact: true },
  { to: "/plan", label: "Plan", icon: SlidersHorizontal, exact: false },
  { to: "/bites", label: "Deals", icon: Tag, exact: false },
  { to: "/ask", label: "Ask", icon: MessageCircle, exact: false },
] as const;

export function Shell({ children }: { children: ReactNode }) {
  const ready = useHydrated();
  const prefs = useSmartBite((state) => state.prefs);
  const cart = useSmartBite((state) => state.cart);
  const setCartOpen = useSmartBite((state) => state.setCartOpen);
  const path = useRouterState({ select: (state) => state.location.pathname });
  const count = cart.reduce((sum, line) => sum + line.qty, 0);

  return (
    <div className="min-h-dvh">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-ink/10 bg-paper px-5 py-6 md:flex">
        <Link to="/" className="block">
          <p className="font-display text-3xl leading-none">SmartBite</p>
          <p className="mt-2 text-sm text-muted">Escape the mess. Not your budget.</p>
        </Link>
        <nav className="mt-10 flex flex-col gap-1">
          {NAV.map((item) => {
            const active = item.exact ? path === item.to : path.startsWith(item.to);
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex min-h-11 items-center gap-3 rounded-full px-3 text-sm font-semibold ${active ? "bg-ink text-paper" : "text-ink"}`}
              >
                <Icon className="size-4" aria-hidden />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <button type="button" className="btn btn-ghost mt-4" onClick={() => setCartOpen(true)}>
          <ShoppingBag className="size-4" aria-hidden />
          Cart {count > 0 ? count : ""}
        </button>
        <p className="mt-auto text-sm text-muted">
          {ready && prefs ? `${rupee(prefs.budget)} · ${prefs.campus}` : "Demo deals, priced with fees."}
        </p>
      </aside>

      <div className="md:pl-60">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-2 bg-paper/90 px-4 py-3 backdrop-blur md:hidden">
          <Link to="/" className="font-display text-2xl leading-none">
            SmartBite
          </Link>
          <div className="flex items-center gap-2">
            {ready && prefs ? (
              <Link to="/plan" className="chip min-h-11 px-3 text-sm">
                {rupee(prefs.budget)}
              </Link>
            ) : (
              <Link to="/plan" className="btn btn-primary min-h-10 px-3 text-sm">
                Budget
              </Link>
            )}
            <button type="button" className="chip min-h-11 px-3" aria-label="Open estimate cart" onClick={() => setCartOpen(true)}>
              <ShoppingBag className="size-4" aria-hidden />
              {count > 0 ? <span className="tabular-nums">{count}</span> : null}
            </button>
          </div>
        </header>
        <main className="mx-auto w-full min-w-0 max-w-5xl px-4 pt-2 pb-28 md:px-8 md:pt-8 md:pb-16">{children}</main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-paper md:hidden">
        <ul className="grid grid-cols-4">
          {NAV.map((item) => {
            const active = item.exact ? path === item.to : path.startsWith(item.to);
            const Icon = item.icon;
            return (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className={`flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-semibold ${active ? "text-chili" : "text-muted"}`}
                >
                  <Icon className="size-5" aria-hidden />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <CartSheet />
    </div>
  );
}
