import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { CartItem, CustomerUser } from "@/lib/types";

export type { CartItem, CustomerUser };

type ShopState = {
  user: CustomerUser | null;
  cart: CartItem[];
  wishlist: string[];
  authReady: boolean;
  setAuthReady: (ready: boolean) => void;
  setSession: (payload: {
    user: CustomerUser | null;
    cart?: CartItem[];
    wishlist?: string[];
  }) => void;
  setCartWishlist: (cart: CartItem[], wishlist: string[]) => void;
  /** Local-only helpers used before sync / for guests before redirect */
  setLocalCart: (cart: CartItem[]) => void;
  setLocalWishlist: (wishlist: string[]) => void;
  clearLocalShop: () => void;
};

export const useShop = create<ShopState>()(
  persist(
    (set) => ({
      user: null,
      cart: [],
      wishlist: [],
      authReady: false,
      setAuthReady: (authReady) => set({ authReady }),
      setSession: ({ user, cart, wishlist }) =>
        set((s) => ({
          user,
          cart: cart ?? (user ? s.cart : []),
          wishlist: wishlist ?? (user ? s.wishlist : []),
        })),
      setCartWishlist: (cart, wishlist) => set({ cart, wishlist }),
      setLocalCart: (cart) => set({ cart }),
      setLocalWishlist: (wishlist) => set({ wishlist }),
      clearLocalShop: () => set({ user: null, cart: [], wishlist: [] }),
    }),
    {
      name: "hh-shop-v2",
      partialize: (s) => ({
        // Keep guest draft only; logged-in state reloads from Mongo
        cart: s.user ? [] : s.cart,
        wishlist: s.user ? [] : s.wishlist,
      }),
      storage: createJSONStorage(() =>
        typeof window !== "undefined" ? window.localStorage : (undefined as unknown as Storage),
      ),
    },
  ),
);

export const cartTotals = (cart: CartItem[]) => {
  const subtotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const itemCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const delivery = subtotal === 0 || subtotal >= 499 ? 0 : 49;
  return { subtotal, itemCount, delivery, total: subtotal + delivery };
};

export const formatINR = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);
