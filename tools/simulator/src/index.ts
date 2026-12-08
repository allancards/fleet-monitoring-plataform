import http from 'http';
import { config } from './config.js';
import { generateTelemetry } from './vehicle.js';
import { sendTelemetry } from './sender.js';

// 1. Healthcheck HTTP para o Render
const port = Number(process.env.PORT) || 10000;
http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Simulator OK');
}).listen(port, '0.0.0.0', () => {
  console.log(`🌐 Healthcheck rodando na porta ${port}`);
});

console.log('🚗 Iniciando simulador de frota...');

// Estado inicial dos veículos
const vehicleStates = config.VEHICLES.map(v => ({
  ...v,
  lat: v.lat,
  lng: v.lng,
}));

let nextVehicleNumber = vehicleStates.length + 1;
let cycleCount = 0;

// Função para adicionar um veículo novo na frota (até um limite para não estourar memória/banco)
function maybeSpawnNewVehicle() {
  const MAX_VEHICLES = Number(process.env.MAX_VEHICLES) || 50;
  if (vehicleStates.length >= MAX_VEHICLES) return;

  const id = `veh-${String(nextVehicleNumber).padStart(3, '0')}`;
  // Gera perto de São Paulo com pequena variação
  const lat = -23.5505 + (Math.random() - 0.5) * 0.05;
  const lng = -46.6333 + (Math.random() - 0.5) * 0.05;

  vehicleStates.push({
    id,
    name: `Veículo ${nextVehicleNumber}`,
    lat,
    lng,
  });

  console.log(`🆕 Novo veículo entrou na frota: ${id} (Total: ${vehicleStates.length})`);
  nextVehicleNumber++;
}

async function tick() {
  cycleCount++;
  console.log(`🔄 [Ciclo #${cycleCount}] Enviando telemetria de ${vehicleStates.length} veículos...`);

  // A cada 3 ciclos, adiciona 1 veículo novo automaticamente
  if (cycleCount % 3 === 0) {
    maybeSpawnNewVehicle();
  }

  // Timeout de segurança de 8s para nunca travar esperando o Gateway
  const cycleTimeout = new Promise((_, reject) =>
    setTimeout(() => reject(new Error('Timeout no envio do lote')), 8000)
  );

  try {
    const promises = vehicleStates.map(async (vehicle) => {
      const telemetry = generateTelemetry(vehicle);
      vehicle.lat = telemetry.lat;
      vehicle.lng = telemetry.lng;

      await sendTelemetry({
        vehicleId: telemetry.id,
        latitude: telemetry.lat,
        longitude: telemetry.lng,
        speed: telemetry.speed,
        ignition: telemetry.ignition,
        timestamp: telemetry.timestamp,
      });
    });

    await Promise.race([Promise.allSettled(promises), cycleTimeout]);
    console.log(`✅ [Ciclo #${cycleCount}] Lote concluído.`);
  } catch (error) {
    console.error(`⚠️ [Ciclo #${cycleCount}] Aviso:`, error instanceof Error ? error.message : error);
  }
}

// Usa setInterval fixo: mesmo se uma requisição atrasar, o próximo ciclo dispara garantidamente!
const intervalMs = Number(config.INTERVAL_MS) || 5000;
console.log(`⏱️ Intervalo configurado: ${intervalMs}ms`);

tick(); // Roda o primeiro imediatamente
setInterval(tick, intervalMs);

process.on('SIGTERM', () => {
  console.log('🛑 Simulador encerrado pelo Render.');
  process.exit(0);
});
