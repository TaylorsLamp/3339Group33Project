# Data Platform Frontend

Vue 3, Vite, Tailwind CSS, Vuelidate, and Pinia frontend.

## Prerequisites

- Node.js 22 (verified with 22.14.0)
- npm 10
- A running backend and a MongoDB instance for complete local functionality

## Install

```sh
npm ci
```

## Environment configuration

Copy or edit `.env` in this directory. `VITE_ROOT_API` is public and is embedded when Vite builds:

```dotenv
VITE_ROOT_API=<backend API origin or deployment URL>
```

Use a full origin for a separately hosted API. If the API is proxied under the same origin, use a path such as `/api`. Do not place secrets in this file. Restart development or rebuild after changing this value.

## Start and build

```sh
npm run dev
npm run build
npm run serve -- --host 127.0.0.1 --port 5173 --strictPort
# Alias preview command:
npm run preview
```

## Code checks

Run `npm run lint` and `npm test` for ESLint and the Vitest/Vue Test Utils suite. After `npm run build`, run `npm run test:e2e` for real browser workflows and axe accessibility checks. Browser tests require local MongoDB, backend dependencies and Microsoft Edge; CI installs Chromium. Tests create and remove a separate MongoDB database and do not use the grading database URI. See the root README and `docs/ACCESSIBILITY.md` for details.

`npm run dev` starts the development server. `npm run build` writes the production files to `dist`; `npm run serve` or `npm run preview` previews that build.

## Static hosting and SPA fallback

The router uses browser history mode. The host must serve `index.html` as the fallback for unknown application routes and must still serve files from `assets` and the public directory normally. Typical examples:

- Netlify: `/public/_redirects` with `/* /index.html 200`
- Nginx: `try_files $uri $uri/ /index.html`
- Apache: rewrite unknown paths to `index.html`

Vite uses the host-root base `/` so nested history routes resolve assets correctly. Deploy the contents of `dist` only, configure production `VITE_ROOT_API` before building, and verify direct-route refresh, asset loading and API calls after deployment. Set backend `CORS_ORIGIN` to this frontend's exact origin. A subdirectory deployment needs a corresponding Vite base change and rebuild. See the root README for the complete verified setup.
