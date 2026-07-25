import { useEffect } from "react";
import { toast } from "sonner";
import {
  addToCartServer,
  clearCartServer,
  getCustomerSession,
  removeFromCartServer,
  toggleWishlistServer,
  updateCartQtyServer,
} from "@/api/customer";
import { useShop, type CartItem } from "@/store/shop";

/** Loads MongoDB user + cart/wishlist into the client store on mount. */
export function AuthShopSync() {
  const setSession = useShop((s) => s.setSession);
  const setAuthReady = useShop((s) => s.setAuthReady);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const session = await getCustomerSession();
        if (cancelled) return;
        if (session.authenticated) {
          setSession({
            user: session.user,
            cart: session.cart,
            wishlist: session.wishlist,
          });
        } else {
          setSession({ user: null });
        }
      } catch {
        if (!cancelled) setSession({ user: null });
      } finally {
        if (!cancelled) setAuthReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [setSession, setAuthReady]);

  return null;
}

async function ensureLoggedIn(): Promise<boolean> {
  const state = useShop.getState();
  if (state.user) return true;

  try {
    const session = await getCustomerSession();
    if (session.authenticated) {
      useShop.getState().setSession({
        user: session.user,
        cart: session.cart,
        wishlist: session.wishlist,
      });
      return true;
    }
  } catch {
    // fall through
  }

  toast.error("Please log in to save items to your account", {
    action: {
      label: "Log in",
      onClick: () => {
        window.location.href = `/login?redirect=${encodeURIComponent(window.location.pathname)}`;
      },
    },
  });
  return false;
}

export async function addToCart(item: Omit<CartItem, "quantity">, qty = 1) {
  if (!(await ensureLoggedIn())) return false;
  const quantity = Math.max(1, Math.floor(qty));
  try {
    const result = await addToCartServer({ data: { item, qty: quantity } });
    useShop.getState().setCartWishlist(result.cart, result.wishlist);
    toast.success(`Added ${quantity} × ${item.name}`);
    return true;
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Could not update cart";
    if (/log in|Unauthorized|Please log in/i.test(msg)) {
      useShop.getState().setSession({ user: null });
      toast.error("Session expired — please log in again", {
        action: {
          label: "Log in",
          onClick: () => {
            window.location.href = `/login?redirect=${encodeURIComponent(window.location.pathname)}`;
          },
        },
      });
    } else {
      toast.error(msg);
    }
    return false;
  }
}

export async function updateQty(id: string, qty: number) {
  if (!(await ensureLoggedIn())) return;
  try {
    const result = await updateCartQtyServer({ data: { id, qty } });
    useShop.getState().setCartWishlist(result.cart, result.wishlist);
  } catch (e) {
    toast.error(e instanceof Error ? e.message : "Could not update cart");
  }
}

export async function removeFromCart(id: string) {
  if (!(await ensureLoggedIn())) return;
  try {
    const result = await removeFromCartServer({ data: { id } });
    useShop.getState().setCartWishlist(result.cart, result.wishlist);
  } catch (e) {
    toast.error(e instanceof Error ? e.message : "Could not update cart");
  }
}

export async function clearCart() {
  if (!(await ensureLoggedIn())) return;
  try {
    const result = await clearCartServer();
    useShop.getState().setCartWishlist(result.cart, result.wishlist);
  } catch (e) {
    toast.error(e instanceof Error ? e.message : "Could not clear cart");
  }
}

export async function toggleWishlist(productId: string) {
  if (!(await ensureLoggedIn())) return false;
  try {
    const result = await toggleWishlistServer({ data: { productId } });
    useShop.getState().setCartWishlist(result.cart, result.wishlist);
    const added = result.wishlist.includes(productId);
    toast.success(added ? "Saved to wishlist" : "Removed from wishlist");
    return true;
  } catch (e) {
    toast.error(e instanceof Error ? e.message : "Could not update wishlist");
    return false;
  }
}
