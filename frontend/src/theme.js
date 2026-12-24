import { createTheme } from "@mui/material/styles";

// The same colours as the variables in App.css, for the Material UI parts
const theme = createTheme({
  palette: {
    mode: "dark",
    primary: { main: "#ff7a45", contrastText: "#140904" },
    secondary: { main: "#9fc3ff" },
    success: { main: "#5fe0a6" },
    error: { main: "#ff8080" },
    background: { default: "#0a0d13", paper: "#141a25" },
    text: { primary: "#eef2f9", secondary: "#a3afc2" },
    divider: "#263041",
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: '"Geist", system-ui, sans-serif',
    button: { textTransform: "none", fontWeight: 600 },
  },
  components: {
    MuiPaper: { styleOverrides: { root: { backgroundImage: "none" } } },
    MuiButton: { defaultProps: { disableElevation: true }, styleOverrides: { root: { borderRadius: 999 } } },
    MuiRating: { styleOverrides: { iconFilled: { color: "#ffc27a" }, iconEmpty: { color: "#46536a" } } },
  },
});

export default theme;
