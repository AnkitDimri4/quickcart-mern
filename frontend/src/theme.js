import { createTheme } from "@mui/material/styles";

// The same colours as the variables in App.css, for the Material UI parts
const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: "#14171c", contrastText: "#ffffff" },
    secondary: { main: "#12503d" },
    success: { main: "#17714a" },
    error: { main: "#b3261e" },
    background: { default: "#f6f7f7", paper: "#ffffff" },
    text: { primary: "#14171c", secondary: "#555e65" },
    divider: "#d9dddd",
  },
  shape: { borderRadius: 6 },
  typography: {
    fontFamily: '"Archivo Variable", system-ui, sans-serif',
    button: { textTransform: "none", fontWeight: 600 },
  },
  components: {
    MuiPaper: { styleOverrides: { root: { backgroundImage: "none" } } },
    MuiButton: { defaultProps: { disableElevation: true }, styleOverrides: { root: { borderRadius: 999 } } },
    MuiRating: { styleOverrides: { iconFilled: { color: "#d99a00" }, iconEmpty: { color: "#c3c9cb" } } },
  },
});

export default theme;
