import { defineConfig } from 'astro/config';
import mdx from "@astrojs/mdx";
import svelte from "@astrojs/svelte";
import vercel from "@astrojs/vercel/serverless";
import solidJs from "@astrojs/solid-js";

// https://astro.build/config
export default defineConfig({
  site: "https://sarthakmohanty.com",
  integrations: [mdx(), svelte(), solidJs()],
  experimental: {
    assets: true
  },
  output: "server",
  adapter: vercel()
});