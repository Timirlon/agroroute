import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import { ThemeProvider, createTheme, CssBaseline } from "@mui/material";
import { store } from "./app/store";
import App from "./App";
import "leaflet/dist/leaflet.css";
import "./style.css";
const theme = createTheme({
  palette: {
    primary: { main: "#087553" },
    background: { default: "#f4f7fa" },
    text: { primary: "#172a3e" },
  },
  typography: {
    fontFamily: "Inter, Segoe UI, Arial, sans-serif",
    button: { textTransform: "none", fontWeight: 600 },
  },
  shape: { borderRadius: 9 },
  components: { MuiButton: { defaultProps: { disableElevation: true } } },
});
createRoot(document.getElementById("root")!).render(
  <Provider store={store}>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ThemeProvider>
  </Provider>,
);
