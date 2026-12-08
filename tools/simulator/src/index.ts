  import http from 'http';
  import { config } from './config.js';
  import { generateTelemetry } from './vehicle.js';
  import { sendTelemetry } from './sender.js';

  // 1. Abre a porta HTTP exigida pelo Render Web Service (Free Tier)
  const port = Number(process.env.PORT) || 10000;
  http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('Simulator OK');
  }).listen(port, '0.0.0.0', () => {
    console.log(`🌐 Healthcheck rodando na porta ${port}`);
  });

  console.log('🚗 Iniciando simulador de frota...');

  // Estado atual dos veículos (para manter posição)
  const vehicleStates = config.VEHICLES.map(v => ({
    ...v,
    lat: v.lat,
    lng: v.lng,
  }));

  let isRunning = true;

  // Função que é executada a cada intervalo
  async function tick() {
    if (!isRunning) return;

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
        console.log(`📤 Enviado: ${telemetry.id} -> (${telemetry.lat.toFixed(4)}, ${telemetry.lng.toFixed(4)}) ${telemetry.speed} km/h`);
      });

      await Promise.allSettled(promises); // allSettled evita que 1 erro derrube o lote todo
    } catch (error) {
      console.error('❌ Erro no ciclo do simulador:', error);
    } finally {
      // Agenda o próximo ciclo apenas após o atual terminar
      if (isRunning) {
        setTimeout(tick, config.INTERVAL_MS);
      }
    }
  }

  // Inicia o loop
  tick();

  // Tratamento de encerramento (SIGINT local / SIGTERM no Render)
  const shutdown = () => {
    console.log('🛑 Simulador interrompido.');
    isRunning = false;
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
