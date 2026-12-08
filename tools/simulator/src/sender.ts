import { config } from './config.js';

export async function sendTelemetry(payload: any) {
  const rawUrl = (process.env.API_URL || config.GATEWAY_URL || '').trim();
  const endpoint = rawUrl.endsWith('/api/v1/telemetry')
    ? rawUrl
    : `${rawUrl.replace(/\/+$/, '')}/api/v1/telemetry`;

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