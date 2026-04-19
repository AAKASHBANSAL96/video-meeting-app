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
        fontFamily: '"DM Sans", sans-serif',
      },
      body: {
        margin: 0,
        minHeight: "100vh",
        background:
          "radial-gradient(circle at top left, rgba(244, 162, 97, 0.25), transparent 24%), radial-gradient(circle at bottom right, rgba(42, 157, 143, 0.22), transparent 20%), linear-gradient(135deg, #f8f4ec 0%, #edf5f2 48%, #f6efe7 100%)",
      },
      "#root": {
        minHeight: "100vh",
      },
      a: {
        color: "inherit",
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
