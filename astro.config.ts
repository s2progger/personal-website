import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://simontwogood.dev",
  output: "static",
  integrations: [sitemap()],
  // Keep private exports and repository documents out of the development server.
  vite: {
    server: { fs: { allow: ["src", "public", "node_modules", ".astro"] } },
  },
  devToolbar: { enabled: false },
});
