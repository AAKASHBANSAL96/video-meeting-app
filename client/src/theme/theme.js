import { createTheme } from "@mui/material/styles";

export const colors = {
  primary: "#6366F1",
  primaryDark: "#4F46E5",
  primaryLight: "#818CF8",
  secondary: "#8B5CF6",
  success: "#10B981",
  warning: "#F59E0B",
  danger: "#EF4444",
  dark: "#1E293B",
  darker: "#0F172A",
  light: "#F8FAFC",
  border: "#E2E8F0",
  borderDark: "rgba(226, 232, 240, 0.12)",
  surface: "#141B2E",
  surfaceElevated: "#1A2338",
  textMuted: "#94A3B8",
};

export const theme = createTheme({
  palette: {
    mode: "dark",
    primary: {
      main: colors.primary,
      light: colors.primaryLight,
      dark: colors.primaryDark,
      contrastText: "#ffffff",
    },
    secondary: {
      main: colors.secondary,
      light: "#A78BFA",
      dark: "#7C3AED",
      contrastText: "#ffffff",
    },
    success: {
      main: colors.success,
    },
    warning: {
      main: colors.warning,
    },
    error: {
      main: colors.danger,
    },
    background: {
      default: colors.darker,
      paper: colors.surface,
    },
    divider: colors.borderDark,
    text: {
      primary: colors.light,
      secondary: colors.textMuted,
    },
  },
  shape: {
    borderRadius: 14,
  },
  typography: {
    fontFamily: '"Inter", sans-serif',
    h1: { fontFamily: '"Inter", sans-serif', fontWeight: 700, fontSize: "2.5rem", lineHeight: 1.1, letterSpacing: -0.5 },
    h2: { fontFamily: '"Inter", sans-serif', fontWeight: 700, fontSize: "2rem", lineHeight: 1.15, letterSpacing: -0.5 },
    h3: { fontFamily: '"Inter", sans-serif', fontWeight: 700, fontSize: "1.75rem", lineHeight: 1.2, letterSpacing: -0.25 },
    h4: { fontFamily: '"Inter", sans-serif', fontWeight: 700, fontSize: "1.5rem", letterSpacing: -0.25 },
    h5: { fontFamily: '"Inter", sans-serif', fontWeight: 600, fontSize: "1.25rem" },
    h6: { fontFamily: '"Inter", sans-serif', fontWeight: 600, fontSize: "1.05rem" },
    body1: { fontSize: "0.95rem" },
    body2: { fontSize: "0.85rem" },
    button: {
      fontSize: "0.875rem",
      fontWeight: 600,
      textTransform: "none",
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: colors.darker,
        },
      },
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          borderRadius: 10,
          paddingInline: 16,
          paddingBlock: 8,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        fullWidth: true,
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          backgroundColor: "rgba(255,255,255,0.04)",
        },
        notchedOutline: {
          borderColor: colors.borderDark,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontSize: "0.8rem",
          fontWeight: 600,
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          backgroundImage: "none",
          backgroundColor: colors.surface,
        },
      },
    },
  },
});
