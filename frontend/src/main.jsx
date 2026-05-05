import React from "react";
import ReactDOM from "react-dom/client";
import { CssBaseline, GlobalStyles, ThemeProvider } from "@mui/material";
import { Provider } from "react-redux";
import App from "./App";
import { store } from "./app/store";
import { theme } from "./theme";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <GlobalStyles
          styles={{
            body: {
              background:
                "radial-gradient(circle at top left, rgba(12, 163, 135, 0.18), transparent 28%), linear-gradient(180deg, #f4fbf9 0%, #eef5fb 55%, #f9f4ec 100%)",
              minHeight: "100vh",
            },
            "#root": {
              minHeight: "100vh",
            },
          }}
        />
        <App />
      </ThemeProvider>
    </Provider>
  </React.StrictMode>
);
