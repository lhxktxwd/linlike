import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ToastProvider } from "../src";
import { App } from "./App";
import "./demo.css";

const container = document.getElementById("root");
if (!container) throw new Error("Root element not found");

createRoot(container).render(
  <StrictMode>
    <ToastProvider position="bottom-right">
      <App />
    </ToastProvider>
  </StrictMode>,
);
