import { createContext, useContext } from "react";

import type { Food } from "../../foods/types";
import type { Table } from "../../tables/types";
import type { CartItem } from "../types";

export type CartContextValue = {
  selectedTableId: number | null;
  selectedTable: Table | null;
  selectTable: (table: Table) => void;

  cartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;

  items: CartItem[];
  addItem: (food: Food) => void;
  decreaseItem: (foodId: number) => void;
  totalItems: number;
  subtotal: number;

  phone: string;
  setPhone: (value: string) => void;

  placeOrder: () => Promise<void>;
  isPlacingOrder: boolean;
};

export const CartContext = createContext<CartContextValue | null>(null);

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside <CartProvider>.");
  }

  return context;
}
