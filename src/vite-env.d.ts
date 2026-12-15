/// <reference types="vite/client" />

/** The settings we read from the .env files (gives autocomplete + type checking). */
interface ImportMetaEnv {
  readonly VITE_USE_MOCK_API: string;
  readonly VITE_API_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
