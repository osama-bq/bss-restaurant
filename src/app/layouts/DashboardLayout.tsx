import { useState } from "react";
import { Box, Container, useMediaQuery, useTheme } from "@mui/material";
import { Outlet, useLoaderData } from "react-router-dom";

import DashboardHeader from "./components/DashboardHeader";
import DashboardSidebar from "./components/DashboardSidebar";
import { COLLAPSED_WIDTH, DRAWER_WIDTH } from "./navConfig";

import CartDrawer from "../../features/new-order/components/CartDrawer";
import type { User } from "../../features/auth/type";

export default function DashboardLayout() {
  const profile = useLoaderData() as User;
  const [drawerOpen, setDrawerOpen] = useState(false);

  const theme = useTheme();
  const isTablet = useMediaQuery(theme.breakpoints.down("md"));

  const currentWidth = isTablet
    ? 0
    : drawerOpen
      ? DRAWER_WIDTH
      : COLLAPSED_WIDTH;

  return (
    <>
      <DashboardHeader
        onDrawerToggle={() => setDrawerOpen(!drawerOpen)}
        drawerOpen={drawerOpen}
        avatarUrl={profile?.image ?? undefined}
        profile={profile}
        isMobile={isTablet}
      />

      <DashboardSidebar open={drawerOpen} />

      <Box
        component="main"
        sx={{
          ml: `${currentWidth}px`,
          pt: 8,
          pb: isTablet ? "80px" : 0,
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

      <CartDrawer />
    </>
  );
}
