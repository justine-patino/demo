import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // host: true lets GitHub Codespaces forward/preview the dev server port.
  server: { host: true },
});
