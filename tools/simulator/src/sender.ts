import { config } from './config.js';

function normalizeTelemetryUrl(raw: string): string {
  const cleaned = raw.trim();

  // Se vier no formato [texto](url), extrai o que está dentro de (...)
  const markdownMatch = cleaned.match(/\[[^\]]*\]\(([^)]+)\)/);
  let url = (markdownMatch ? markdownMatch[1] : cleaned).trim();

  // Remove eventuais colchetes ou parênteses soltos nas pontas
  url = url.replace(/^[[\(]+|[\]\)]+$/g, '').trim();

  // Garante o protocolo https:// se não tiver protocolo
  if (url && !/^https?:\/\//i.test(url)) {
    url = `https://${url}`;
  }

  // Garante o sufixo /api/v1/telemetry sem duplicar
  if (url.endsWith('/api/v1/telemetry')) {
    return url;
  }

  return `${url.replace(/\/+$/, '')}/api/v1/telemetry`;
}

export async function sendTelemetry(payload: any) {
  const rawUrl = process.env.API_URL || config.GATEWAY_URL || '';
  const endpoint = normalizeTelemetryUrl(rawUrl);

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const bodyText = await response.text();
    throw new Error(`HTTP ${response.status} em ${endpoint}: ${bodyText}`);
  }
}