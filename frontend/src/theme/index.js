import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
  palette: {
    primary: {
      main: "#0c7c6b",
      dark: "#085c50",
      light: "#dcf4ee",
    },
    secondary: {
      main: "#f08a24",
      dark: "#c96b11",
      light: "#fff1df",
    },
    background: {
      default: "#f3f8f6",
      paper: "rgba(255, 255, 255, 0.84)",
    },
    text: {
      primary: "#163434",
      secondary: "#52676a",
    },
    success: {
      main: "#2f9e44",
    },
    warning: {
      main: "#d97706",
    },
    error: {
      main: "#c2410c",
    },
  },
  typography: {
    fontFamily: '"Manrope", "Segoe UI", sans-serif',
    h3: {
      fontWeight: 800,
      letterSpacing: "-0.03em",
    },
    h4: {
      fontWeight: 800,
      letterSpacing: "-0.03em",
    },
    h5: {
      fontWeight: 700,
    },
    h6: {
      fontWeight: 700,
    },
    button: {
      textTransform: "none",
      fontWeight: 700,
    },
  },
  shape: {
    borderRadius: 20,
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          backdropFilter: "blur(14px)",
          border: "1px solid rgba(255,255,255,0.55)",
          boxShadow: "0 18px 45px rgba(27, 65, 62, 0.08)",
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 14,
          paddingInline: 16,
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: "rgba(255,255,255,0.72)",
        },
      },
    },
  },
});
