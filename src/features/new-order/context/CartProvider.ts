import { createElement, useState } from "react";
import type { ReactNode } from "react";

import { useCreateOrderMutation } from "../../../api/orders.api";
import { getApiErrorMessage, notify } from "../../../components/Notifier";
import type { OrderMutationPayload } from "../../orders/types";
import type { Table } from "../../tables/types";
import { useOrderCart } from "../hooks/useOrderCart";
import { CartContext } from "./cartContext";
import type { CartContextValue } from "./cartContext";

type CartProviderProps = {
  children: ReactNode;
};

const generateUniqueOrderNumber = (tableNumber: string) => {
  const now = Date.now();
  const year = new Date(now).getFullYear().toString().slice(-2);
  const month = (new Date(now).getMonth() + 1).toString().padStart(2, "0");
  const day = new Date(now).getDate().toString().padStart(2, "0");
  const timestamp = now.toString().slice(-4);

  return `${year}${month}${day}-${tableNumber}-${timestamp}`;
};

export function CartProvider({ children }: CartProviderProps) {
  const [selectedTable, setSelectedTable] = useState<Table | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [phone, setPhone] = useState("");

  const [createOrder, createOrderState] = useCreateOrderMutation();

  const { items, addItem, decreaseItem, totalItems, subtotal, clearCart } =
    useOrderCart(selectedTable?.id ?? null);

  const selectTable = (table: Table) => {
    setSelectedTable(table);
    setCartOpen(false);
    setPhone("");
  };

  const openCart = () => setCartOpen(true);

  const closeCart = () => setCartOpen(false);

  const placeOrder = async () => {
    if (!selectedTable || items.length === 0 || createOrderState.isLoading) {
      return;
    }

    if (
      items.some(
        (item) => !Number.isInteger(item.quantity) || item.quantity <= 0,
      )
    ) {
      return;
    }

    const payload: OrderMutationPayload = {
      tableId: selectedTable.id,
      orderNumber: generateUniqueOrderNumber(selectedTable.tableNumber),
      amount: subtotal,
      phoneNumber: phone.trim() || null,
      items: items.map((item) => {
        const unitPrice =
          item.food.discountType === "None"
            ? item.food.price
            : item.food.discountPrice;

        return {
          foodId: item.food.id,
          foodPackageId: null,
          quantity: item.quantity,
          unitPrice,
          totalPrice: unitPrice * item.quantity,
        };
      }),
    };

    try {
      await createOrder(payload).unwrap();

      setCartOpen(false);
      setPhone("");
      clearCart();

      notify.success("Order placed successfully.");
    } catch (error) {
      notify.error(getApiErrorMessage(error, "Failed to place order."));
    }
  };

  const value: CartContextValue = {
    selectedTableId: selectedTable?.id ?? null,
    selectedTable,
    selectTable,

    cartOpen,
    openCart,
    closeCart,

    items,
    addItem,
    decreaseItem,
    totalItems,
    subtotal,

    phone,
    setPhone,

    placeOrder,
    isPlacingOrder: createOrderState.isLoading,
  };

  return createElement(CartContext.Provider, { value }, children);
}

export default CartProvider;
