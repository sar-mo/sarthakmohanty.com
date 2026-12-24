# Sarthak Mohanty’s 2023 website archive

A static archive of the original personal website. The chess game and typing data are historical snapshots. The schedule and workout integrations have been retired. No API credentials or external API calls are required to build or serve the site.

## Development

Use Node.js 24 and pnpm 9.

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm build
pnpm preview
```

The production build creates static files in `dist/`. Vercel serves those files without serverless functions.
