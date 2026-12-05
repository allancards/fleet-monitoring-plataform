/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL do WebSocket (worker-alerts). Opcional: há fallback em src/config/env.ts */
  readonly VITE_WS_URL?: string;
  /** URL da API (api-gateway). Opcional: há fallback em src/config/env.ts */
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
