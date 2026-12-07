import { useState, type MouseEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  AppBar,
  Avatar,
  Box,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
  Toolbar,
  Tooltip,
  Typography,
  Badge,
} from "@mui/material";
import PersonIcon from "@mui/icons-material/Person";
import LogoutIcon from "@mui/icons-material/Logout";
import {
  COLLAPSED_WIDTH,
  DRAWER_WIDTH,
  getTitleFromPathname,
} from "../navConfig";
import MenuIcon from "@mui/icons-material/Menu";
import {
  DarkModeOutlined,
  LightModeOutlined,
  ShoppingCartOutlined,
} from "@mui/icons-material";
import { useCart } from "../../../features/new-order/context/cartContext";
import type { User } from "../../../features/auth/type";
import ProfileDialog from "./ProfileDialog";
import { BASE_URL, baseApi } from "../../../api/baseApi";
import { clearSession } from "../../auth/authRefresh";
import { store } from "../../store";
import { useThemeMode } from "../../../theme/themeMode";

type Props = {
  drawerOpen: boolean;
  profile: User | null;
  onDrawerToggle: () => void;
  isMobile: boolean;
};

export default function DashboardHeader({
  drawerOpen,
  onDrawerToggle,
  profile,
  isMobile,
}: Props) {
  const location = useLocation();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [profileOpen, setProfileOpen] = useState(false);

  const { openCart, totalItems } = useCart();
  const { mode, toggleMode } = useThemeMode();

  const avatarUrl = profile?.image
    ? `${BASE_URL}/images/user/${profile.image}`
    : "";

  function handleMenuOpen(event: MouseEvent<HTMLElement>) {
    setAnchorEl(event.currentTarget);
  }

  function handleMenuClose() {
    setAnchorEl(null);
  }

  function handleCartOpen() {
    openCart();
  }

  function handleProfileOpen() {
    handleMenuClose();
    setProfileOpen(true);
  }

  function performLogout() {
    clearSession();
    store.dispatch(baseApi.util.resetApiState()); // don't leak cached data to the next user
    navigate("/login");
  }

  const currentWidth = drawerOpen ? DRAWER_WIDTH : COLLAPSED_WIDTH;

  return (
    <AppBar
      sx={{
        width: isMobile ? "100%" : `calc(100% - ${currentWidth}px)`,
        ml: `${currentWidth}px`,
        transition: (theme) =>
          theme.transitions.create(["width", "margin"], {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.enteringScreen,
          }),
      }}
    >
      <Toolbar>
        {!isMobile && (
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={onDrawerToggle}
            sx={{ mr: 2 }}
          >
            <MenuIcon />
          </IconButton>
        )}

        <Typography variant="h6" component="div">
          {getTitleFromPathname(location.pathname)}
        </Typography>

        <Stack
          direction="row"
          spacing={2}
          sx={{ ml: "auto", alignItems: "center" }}
        >
          <Tooltip
            title={
              mode === "dark" ? "Switch to light theme" : "Switch to dark theme"
            }
          >
            <IconButton
              color="inherit"
              aria-label={
                mode === "dark"
                  ? "Switch to light theme"
                  : "Switch to dark theme"
              }
              onClick={toggleMode}
            >
              {mode === "dark" ? <LightModeOutlined /> : <DarkModeOutlined />}
            </IconButton>
          </Tooltip>

          <Box sx={{ display: "flex", alignItems: "center" }}>
            <Tooltip title="Cart">
              <IconButton
                color="inherit"
                onClick={handleCartOpen}
                sx={{ p: 0 }}
              >
                <Badge
                  badgeContent={totalItems}
                  color="secondary"
                  sx={{ mr: { md: 1 } }}
                >
                  <ShoppingCartOutlined />
                </Badge>
              </IconButton>
            </Tooltip>
          </Box>
          <Box sx={{ ml: "auto" }}>
            <Tooltip title="Open settings">
              <IconButton onClick={handleMenuOpen} sx={{ p: 0 }}>
                <Avatar alt="Profile Avatar" src={avatarUrl} />
              </IconButton>
            </Tooltip>

            <Menu
              open={Boolean(anchorEl)}
              anchorEl={anchorEl}
              onClose={handleMenuClose}
            >
              <MenuItem onClick={handleProfileOpen}>
                <ListItemIcon>
                  <PersonIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText primary="Profile" />
              </MenuItem>

              <MenuItem onClick={performLogout}>
                <ListItemIcon>
                  <LogoutIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText primary="Logout" />
              </MenuItem>
            </Menu>
          </Box>
        </Stack>
      </Toolbar>

      <ProfileDialog
        open={profileOpen}
        profile={profile}
        onClose={() => setProfileOpen(false)}
      />
    </AppBar>
  );
}
