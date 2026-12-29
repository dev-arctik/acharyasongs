// apps/web/src/main.tsx
// React entry point. Mounts the app and nothing else — providers live in App.tsx so the
// player sits above the router outlet.

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App";
import "./styles/global.css";

const root = document.getElementById("root");
if (!root) throw new Error("#root missing from index.html");

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
