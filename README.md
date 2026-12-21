# ToolSphere

ToolSphere provides 30 functional utilities built with React 19, Vite, and Tailwind CSS v4. Calculations, text processing, image operations, and generation run in the browser. Currency tools retrieve public reference rates from Frankfurter; entered amounts stay on the device.

## Run it

```bash
npm install
npm run dev       # start the Vite development server
npm run build     # create a production build in dist/
npm run preview   # preview the production build locally
```

## Environment

Set these values in `.env` if needed. If `.env` already exists, add or adjust the entries rather than overwriting the file:

```text
VITE_FRANKFURTER_URL=https://api.frankfurter.dev/v2
VITE_API_TIMEOUT_MS=10000
```

The default Frankfurter API is public and does not require an API key. Vite variables prefixed with `VITE_` are included in browser code, so do not put secrets in them.

## Structure

```
index.html             Vite HTML entry
vite.config.jsx        React and Tailwind build setup
src/
  main.jsx             React entry and global stylesheet
  App.jsx              application shell and hash-based page routing
  pages.jsx            home, directory, category, tool, and saved-tool pages
  legal.jsx            informational pages
  ui.jsx               shared UI components
  lib/frankfurter.js   exchange-rate API client
  tools/*.jsx          browser-based tool implementations
  styles.css           responsive design tokens and Tailwind styles
```

Tool pages are loaded on demand. Text, calculations, image processing, generators, and developer utilities operate locally; currency codes and optional dates are sent to the configured Frankfurter endpoint to retrieve reference rates.

## Deploy

The GitHub Actions workflow deploys `main` to GitHub Pages. After the first successful deployment, the site is available at `https://zaifi-786.github.io/Toolsphere-by-Huzaifa/`. Routing uses hash URLs (for example `/#/tools/word-counter`), so no server rewrite rules are required. Set `VITE_FRANKFURTER_URL` in the build environment if you use a compatible Frankfurter API endpoint. Before deploying, update `SITE.contactEmail` in `src/config.jsx`.

## Ads

`adsEnabled` is `false`; `AdSlot` in `src/pages.jsx` renders nothing until you enable it and add approved AdSense code. Update the privacy and cookie pages at the same time.
