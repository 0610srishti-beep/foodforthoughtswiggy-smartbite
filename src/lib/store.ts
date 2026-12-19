import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Preferences } from "@/lib/types";

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
};

export type CartLine = { itemId: string; qty: number };

type SmartBiteState = {
  prefs: Preferences | null;
  shortlist: string[];
  cart: CartLine[];
  couponId: string | null;
  messages: ChatMessage[];
  cartOpen: boolean;
  setPrefs: (prefs: Preferences) => void;
  toggleShortlist: (id: string) => void;
  addToCart: (itemId: string, restaurant: string, currentRestaurant: string | null) => "added" | "replaced";
  setQty: (itemId: string, qty: number) => void;
  clearCart: () => void;
  setCouponId: (couponId: string | null) => void;
  setCartOpen: (open: boolean) => void;
  pushMessage: (message: ChatMessage) => void;
  clearChat: () => void;
};

export const useSmartBite = create<SmartBiteState>()(
  persist(
    (set) => ({
      prefs: null,
      shortlist: [],
      cart: [],
      couponId: null,
      messages: [],
      cartOpen: false,
      setPrefs: (prefs) => set({ prefs }),
      toggleShortlist: (id) =>
        set((state) => ({
          shortlist: state.shortlist.includes(id)
            ? state.shortlist.filter((item) => item !== id)
            : [...state.shortlist, id],
        })),
      addToCart: (itemId, restaurant, currentRestaurant) => {
        let mode: "added" | "replaced" = "added";
        set((state) => {
          if (currentRestaurant && currentRestaurant !== restaurant) {
            mode = "replaced";
            return { cart: [{ itemId, qty: 1 }], couponId: null };
          }
          const existing = state.cart.find((line) => line.itemId === itemId);
          if (!existing) return { cart: [...state.cart, { itemId, qty: 1 }] };
          return {
            cart: state.cart.map((line) =>
              line.itemId === itemId ? { ...line, qty: Math.min(6, line.qty + 1) } : line,
            ),
          };
        });
        return mode;
      },
      setQty: (itemId, qty) =>
        set((state) => ({
          cart: qty <= 0 ? state.cart.filter((line) => line.itemId !== itemId) : state.cart.map((line) => (line.itemId === itemId ? { ...line, qty } : line)),
          couponId: qty <= 0 && state.cart.length <= 1 ? null : state.couponId,
        })),
      clearCart: () => set({ cart: [], couponId: null }),
      setCouponId: (couponId) => set({ couponId }),
      setCartOpen: (cartOpen: boolean) => set({ cartOpen }),
      pushMessage: (message) =>
        set((state) => ({ messages: [...state.messages, message].slice(-24) })),
      clearChat: () => set({ messages: [] }),
    }),
    {
      name: "smartbite",
      skipHydration: true,
      partialize: (state) => ({
        prefs: state.prefs,
        shortlist: state.shortlist,
        cart: state.cart,
        couponId: state.couponId,
        messages: state.messages,
      }),
    },
  ),
);
