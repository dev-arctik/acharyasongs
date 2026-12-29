// apps/web/vite.config.ts
// Vite config for the reader. Corpus JSON is served from public/data, which is a symlink to
// packages/corpus/data so `pnpm extract` output is picked up without a copy step.

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // packages/client is source, not a build, so it must share the app's one copy of React.
  resolve: { dedupe: ["react", "react-dom"] },
  server: { fs: { allow: [".."] } },
  build: { target: "es2022" },
});
