import { defineConfig } from 'astro/config';
import mdx from "@astrojs/mdx";
import vercel from '@astrojs/vercel/serverless';

import svelte from "@astrojs/svelte";

// https://astro.build/config
export default defineConfig({
  integrations: [mdx(), svelte()],
  output: 'server',
  adapter: vercel(),
  experimental: {
    assets: true
  }
});