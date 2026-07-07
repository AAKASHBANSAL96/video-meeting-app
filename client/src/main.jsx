import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import { BrowserRouter } from "react-router-dom";
import { CssBaseline, GlobalStyles, ThemeProvider } from "@mui/material";

import App from "./App";
import { persistor, store } from "./app/store";
import { theme } from "./theme/theme";

const globalStyles = (
  <GlobalStyles
    styles={{
      ":root": {
        fontFamily: '"Inter", sans-serif',
      },
      body: {
        margin: 0,
        minHeight: "100vh",
        background:
          "radial-gradient(circle at top left, rgba(99, 102, 241, 0.16), transparent 26%), radial-gradient(circle at bottom right, rgba(139, 92, 246, 0.14), transparent 24%), linear-gradient(180deg, #0b1220 0%, #0f172a 50%, #0b1220 100%)",
      },
      "#root": {
        minHeight: "100vh",
      },
      a: {
        color: "inherit",
        textDecoration: "none",
      },
      "::-webkit-scrollbar": {
        width: 8,
        height: 8,
      },
      "::-webkit-scrollbar-thumb": {
        backgroundColor: "rgba(148, 163, 184, 0.35)",
        borderRadius: 8,
      },
      "::-webkit-scrollbar-track": {
        backgroundColor: "transparent",
      },
    }}
  />
);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          {globalStyles}
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </ThemeProvider>
      </PersistGate>
    </Provider>
  </React.StrictMode>
);
