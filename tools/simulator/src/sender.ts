import axios from 'axios';
import { config } from './config.js';

export async function sendTelemetry(payload: any) {
  const rawUrl = (process.env.API_URL || config.API_URL || '').trim();
  // Garante que o endpoint termine exatamente com /api/v1/telemetry sem duplicar
  const endpoint = rawUrl.endsWith('/api/v1/telemetry')
    ? rawUrl
    : `${rawUrl.replace(/\/+$/, '')}/api/v1/telemetry`;

  await axios.post(endpoint, payload);
}