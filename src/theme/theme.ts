import { alpha, createTheme } from "@mui/material/styles";

/*
 * BSS Restaurant ships two themes. Both share typography, shape and component
 * defaults; only the palette and a few dark-only surface treatments differ.
 * `ThemeModeProvider` selects one at runtime, so components must keep using
 * palette tokens rather than fixed colors.
 */

const LIGHT = {
  primary: "#6a4cff",
  canvas: "#eef0f5",
  paper: "#ffffff",
  neutral: "#616161",
};

const DARK = {
  canvas: "#0e1016",
  paper: "#161923",
  raised: "#1c2030",
  hero: "#0a0c12",
  textPrimary: "#e9ebf3",
  textSecondary: "#a3a9bb",
  textDisabled: "#6f7486",
  border: "rgba(255, 255, 255, 0.09)",
};

const typography = {
  fontFamily: "Inter, Roboto, Arial, sans-serif",
};

const shape = {
  borderRadius: 10,
};

const tableCellRoot = {
  maxWidth: 200,
  whiteSpace: "nowrap",
  overflow: "hidden",
  textOverflow: "ellipsis",
} as const;

/*
 * `palette[color].dark` is used as the foreground colour of tinted chips in
 * RecentOrders, FinancialOverview, StatCard and RestaurantTableCard. On a
 * dark surface that foreground must be *lighter* than `main`, so `dark` is
 * intentionally set to a lighter tint. `light` remains the lightest tone.
 */
const DARK_ACCENTS = {
  primary: {
    light: "#c9c0ff",
    main: "#8f7dff",
    dark: "#b4a7ff",
    contrastText: "#0b0d14",
  },
  secondary: {
    light: "#fecdd3",
    main: "#fb7185",
    dark: "#fda4af",
    contrastText: "#1a0a0e",
  },
  error: {
    light: "#fecaca",
    main: "#f87171",
    dark: "#fca5a5",
    contrastText: "#1a0a0e",
  },
  warning: {
    light: "#fde68a",
    main: "#fbbf24",
    dark: "#fcd34d",
    contrastText: "#1a1204",
  },
  info: {
    light: "#bae6fd",
    main: "#38bdf8",
    dark: "#7dd3fc",
    contrastText: "#04141d",
  },
  success: {
    light: "#bbf7d0",
    main: "#4ade80",
    dark: "#86efac",
    contrastText: "#04140a",
  },
} as const;

/*
 * The original light theme. Colors are preserved exactly; the only addition is
 * the full `neutral` scale so the custom Paid-status color has the same shape
 * as the other palette colors.
 */
export const lightTheme = createTheme({
  palette: {
    mode: "light",

    primary: {
      main: LIGHT.primary,
    },

    neutral: {
      light: "#8a8a8a",
      main: LIGHT.neutral,
      dark: "#3d3d3d",
      contrastText: "#ffffff",
    },

    background: {
      default: LIGHT.canvas,
      paper: LIGHT.paper,
    },
  },

  typography,
  shape,

  components: {
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
    },

    MuiCard: {
      defaultProps: {
        variant: "outlined",
      },
    },

    MuiTableCell: {
      styleOverrides: {
        root: {
          ...tableCellRoot,
        },
      },
    },
  },
});

export const darkTheme = createTheme({
  palette: {
    mode: "dark",

    primary: DARK_ACCENTS.primary,
    secondary: DARK_ACCENTS.secondary,
    error: DARK_ACCENTS.error,
    warning: DARK_ACCENTS.warning,
    info: DARK_ACCENTS.info,
    success: DARK_ACCENTS.success,

    /*
     * `neutral` is used for the "Paid" order status. It is a custom palette
     * entry, so MUI does not generate the light/dark/contrastText variants.
     */
    neutral: {
      light: "#c5cad8",
      main: "#9aa2b8",
      dark: "#d7dbe6",
      contrastText: "#0b0d14",
    },

    background: {
      default: DARK.canvas,
      paper: DARK.paper,
    },

    text: {
      primary: DARK.textPrimary,
      secondary: DARK.textSecondary,
      disabled: DARK.textDisabled,
    },

    divider: DARK.border,

    action: {
      active: "#c7ccda",
      hover: "rgba(255, 255, 255, 0.06)",
      selected: alpha(DARK_ACCENTS.primary.main, 0.16),
      disabled: "rgba(255, 255, 255, 0.32)",
      disabledBackground: "rgba(255, 255, 255, 0.1)",
      focus: alpha(DARK_ACCENTS.primary.main, 0.28),
    },

    /*
     * Login.tsx uses grey.900 for its hero panel, grey.800 for feature tiles
     * and grey.400 for secondary text. Remapping those greys keeps the fixed
     * values in that file consistent with the dark palette.
     */
    grey: {
      400: DARK.textSecondary,
      800: DARK.raised,
      900: DARK.hero,
    },
  },

  typography,
  shape,

  components: {
    MuiAppBar: {
      /*
       * A bright primary AppBar is very loud against dark content, and the
       * header's controls use `color="inherit"`. A dark, elevated surface
       * keeps the shell readable.
       */
      defaultProps: {
        color: "inherit",
        elevation: 0,
      },
      styleOverrides: {
        root: {
          backgroundColor: DARK.paper,
          backgroundImage: "none",
          color: DARK.textPrimary,
          borderBottom: `1px solid ${DARK.border}`,
        },
      },
    },

    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
    },

    MuiCard: {
      defaultProps: {
        variant: "outlined",
      },
    },

    MuiTableCell: {
      styleOverrides: {
        root: {
          ...tableCellRoot,
          borderColor: DARK.border,
        },
      },
    },

    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: "#222735",
          color: DARK.textPrimary,
          border: "1px solid rgba(255, 255, 255, 0.08)",
          borderRadius: 8,
          fontSize: 12,
        },
      },
    },
  },
});
