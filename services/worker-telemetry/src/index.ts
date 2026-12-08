import { startConsumer } from './consumer.js';
import http from 'http';

// 1. Inicia o servidor HTTP de healthcheck IMEDIATAMENTE
const port = Number(process.env.PORT) || 10000;

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('OK');
});

server.listen(port, '0.0.0.0', () => {
  console.log(`🌐 Healthcheck server rodando na porta ${port}`);
});

console.log('🚀 Iniciando Worker de Telemetria...');

startConsumer().catch((err) => {
  console.error('❌ Falha crítica no worker:', err);
  process.exit(1);
});