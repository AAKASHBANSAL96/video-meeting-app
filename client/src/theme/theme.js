import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
  palette: {
    primary: {
      main: "#d95d39",
      light: "#ef8d62",
      dark: "#b64a2b",
    },
    secondary: {
      main: "#2a9d8f",
      light: "#6cc5b8",
      dark: "#1d7065",
    },
    background: {
      default: "#f6f0e6",
      paper: "#ffffff",
    },
    text: {
      primary: "#172033",
      secondary: "#516072",
    },
  },
  shape: {
    borderRadius: 18,
  },
  typography: {
    fontFamily: '"DM Sans", sans-serif',
    h1: {
      fontFamily: '"Space Grotesk", sans-serif',
      fontWeight: 700,
      fontSize: "clamp(2.8rem, 7vw, 5.8rem)",
      lineHeight: 0.95,
      letterSpacing: "-0.06em",
    },
    h4: {
      fontFamily: '"Space Grotesk", sans-serif',
      fontWeight: 700,
    },
    h5: {
      fontFamily: '"Space Grotesk", sans-serif',
      fontWeight: 700,
    },
    h6: {
      fontFamily: '"Space Grotesk", sans-serif',
      fontWeight: 700,
    },
    button: {
      fontWeight: 700,
      textTransform: "none",
    },
  },
  components: {
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          borderRadius: 16,
          paddingInline: 18,
          paddingBlock: 12,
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
          borderRadius: 16,
          backgroundColor: "rgba(255,255,255,0.85)",
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 999,
        },
      },
    },
  },
});
