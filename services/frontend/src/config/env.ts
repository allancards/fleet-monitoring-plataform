// Configuração de ambiente do frontend (valores injetados pelo Vite em build time).
// Arquivos carregados pelo Vite: .env, .env.development (npm run dev) e .env.production (npm run build).

const DEV_WS_URL = 'http://localhost:3001';
const DEV_API_URL = 'http://localhost:3000';

function clean(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed.replace(/\/+$/, '') : undefined;
}

function resolveWsUrl(): string {
  const fromEnv = clean(import.meta.env.VITE_WS_URL);
  if (fromEnv) return fromEnv;

  // Desenvolvimento local: fallback para o worker-alerts na porta padrão.
  if (import.meta.env.DEV) return DEV_WS_URL;

  // Produção sem VITE_WS_URL: nunca cair em localhost (apontaria para a máquina do usuário).
  // Usa a mesma origem da página, o que funciona atrás de um proxy reverso que encaminhe /socket.io.
  console.warn('⚠️ VITE_WS_URL não definida em produção; usando a origem da página para o WebSocket.');
  return window.location.origin;
}

function resolveApiUrl(): string {
  const fromEnv = clean(import.meta.env.VITE_API_URL);
  if (fromEnv) return fromEnv;
  return import.meta.env.DEV ? DEV_API_URL : window.location.origin;
}

export const env = {
  WS_URL: resolveWsUrl(),
  API_URL: resolveApiUrl(),
};
