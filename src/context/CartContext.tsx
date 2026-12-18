
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useQuery } from "@tanstack/react-query";

import type { Treat } from "../types/treat";
import { getPublicDeliveryFee } from "../services/settings.service";

export const DEFAULT_DELIVERY_FEE = 1500;

export interface CartItem {
  treat: Treat;
  quantity: number;
}

interface CartContextType {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  deliveryFee: number;
  total: number;
  addToCart: (treat: Treat) => void;
  removeFromCart: (treatId: string) => void;
  updateQuantity: (treatId: string, quantity: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = "habby_cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const deliveryFeeQuery = useQuery({
    queryKey: ["public-delivery-fee"],
    queryFn: getPublicDeliveryFee,
    staleTime: 60_000,
    retry: 1,
  });

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addToCart = useCallback((treat: Treat) => {
    setItems((current) => {
      const existing = current.find((item) => item.treat.id === treat.id);

      if (existing) {
        if (existing.quantity >= treat.stock) return current;

        return current.map((item) =>
          item.treat.id === treat.id
            ? { ...item, treat, quantity: item.quantity + 1 }
            : item,
        );
      }

      if (treat.stock < 1 || !treat.isActive) return current;

      return [...current, { treat, quantity: 1 }];
    });
  }, []);

  const removeFromCart = useCallback((treatId: string) => {
    setItems((current) =>
      current.filter((item) => item.treat.id !== treatId),
    );
  }, []);

  const updateQuantity = useCallback(
    (treatId: string, quantity: number) => {
      setItems((current) =>
        current.map((item) => {
          if (item.treat.id !== treatId) return item;

          return {
            ...item,
            quantity: Math.max(1, Math.min(quantity, item.treat.stock)),
          };
        }),
      );
    },
    [],
  );

  const clearCart = useCallback(() => setItems([]), []);

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );

  const subtotal = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + item.treat.price * item.quantity,
        0,
      ),
    [items],
  );

  // Use the API value when available.
  // The fallback matches the backend's initial default.
  const currentDeliveryFee =
    deliveryFeeQuery.data ?? DEFAULT_DELIVERY_FEE;

  const deliveryFee = items.length > 0 ? currentDeliveryFee : 0;
  const total = subtotal + deliveryFee;

  const value = useMemo(
    () => ({
      items,
      itemCount,
      subtotal,
      deliveryFee,
      total,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
    }),
    [
      items,
      itemCount,
      subtotal,
      deliveryFee,
      total,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
    ],
  );

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
}
