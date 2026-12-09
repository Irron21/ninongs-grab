/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  /** 'false' to hit the real Express /api/v2 endpoints; anything else uses seeded mocks. */
  readonly VITE_USE_MOCKS?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module '*.jpg' { const src: string; export default src; }
declare module '*.png' { const src: string; export default src; }
declare module '@utils/api' {
  import type { AxiosInstance } from 'axios';
  const api: AxiosInstance;
  export default api;
}
