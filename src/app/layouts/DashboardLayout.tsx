import { useState } from "react";
import { Box, Container, useMediaQuery, useTheme } from "@mui/material";
import { Outlet, useLoaderData } from "react-router-dom";

import DashboardHeader from "./components/DashboardHeader";
import DashboardSidebar from "./components/DashboardSidebar";
import { COLLAPSED_WIDTH, DRAWER_WIDTH } from "./navConfig";

import CartDrawer from "../../features/new-order/components/CartDrawer";
import { useCart } from "../../features/new-order/context/cartContext";

export default function DashboardLayout() {
  const profile = useLoaderData() as { image?: string };
  const [drawerOpen, setDrawerOpen] = useState(false);

  const {
    selectedTable,
    cartOpen,
    openCart,
    closeCart,
    items,
    subtotal,
    phone,
    setPhone,
    addItem,
    decreaseItem,
    totalItems,
    placeOrder,
    isPlacingOrder,
  } = useCart();

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  console.log("cart data", items);

  const currentWidth = isMobile
    ? 0
    : drawerOpen
      ? DRAWER_WIDTH
      : COLLAPSED_WIDTH;

  const handleCartClick = () => {
    openCart();
  };

  return (
    <>
      <DashboardHeader
        onDrawerToggle={() => setDrawerOpen(!drawerOpen)}
        drawerOpen={drawerOpen}
        onCartClick={handleCartClick}
        cartItemsCount={totalItems}
        avatarUrl={profile?.image}
        isMobile={isMobile}
      />

      <DashboardSidebar open={drawerOpen} />

      <Box
        component="main"
        sx={{
          ml: `${currentWidth}px`,
          pt: 8,
          pb: isMobile ? "80px" : 0,
          transition: (theme) =>
            theme.transitions.create("margin", {
              easing: theme.transitions.easing.sharp,
              duration: theme.transitions.duration.enteringScreen,
            }),
        }}
      >
        <Container maxWidth="xl" sx={{ py: 3 }}>
          <Outlet />
        </Container>
      </Box>

      <CartDrawer
        open={cartOpen}
        onClose={closeCart}
        table={selectedTable}
        items={items}
        subtotal={subtotal}
        phone={phone}
        onPhoneChange={setPhone}
        onAdd={(foodId) => {
          const item = items.find((cartItem) => cartItem.food.id === foodId);
          if (item) addItem(item.food);
        }}
        onDecrease={decreaseItem}
        onPlaceOrder={placeOrder}
        onPlaceOrderLoading={isPlacingOrder}
      />
    </>
  );
}
