import { defineConfig } from "astro/config";
import { unified } from "@astrojs/markdown-remark";
import netlify from "@astrojs/netlify";
import react from "@astrojs/react";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";

import partytown from "@astrojs/partytown";

// https://astro.build/config
export default defineConfig({
  site: "https://adiravraham.com",
  integrations: [
    react(),
    mdx(),
    sitemap({
      filter: (page) => page !== "https://adiravraham.com/subscription/",
    }),
    partytown(),
  ],
  markdown: { processor: unified() },
  output: "static",
  adapter: netlify(),
});
