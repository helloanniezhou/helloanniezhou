import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { PublishedPostsProvider } from "./context/PublishedPostsContext";
import { ThemeProvider } from "./context/ThemeContext";
import "./App.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <PublishedPostsProvider>
          <App />
        </PublishedPostsProvider>
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>
);
