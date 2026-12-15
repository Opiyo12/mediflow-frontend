/**
 * App settings from the .env files, in one place.
 *  - `npm run dev`   reads .env.development
 *  - `npm run build` reads .env.production
 *
 * Import these instead of reading `import.meta.env` all over the app.
 * (They are plain constants so the production build can drop mock code completely.)
 */

/** true = use fake data, false = call the real backend. */
export const USE_MOCK_API = import.meta.env.VITE_USE_MOCK_API === "true";

/** Base address of the backend, e.g. "http://localhost:8000/api". */
export const API_URL = import.meta.env.VITE_API_URL;
