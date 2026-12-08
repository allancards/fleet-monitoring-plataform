import { Server as SocketIOServer } from 'socket.io';
import { createServer } from 'http';
import { env } from '../config/env.js';

let io: SocketIOServer;

export function startWebSocketServer() {
  // 1. Cria um único servidor HTTP que também responde ao Healthcheck do Render
  const httpServer = createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('Worker Alerts OK');
  });

  // 2. Acopla o Socket.IO nesse mesmo servidor HTTP
  io = new SocketIOServer(httpServer, {
    cors: {
      origin: '*', // Ajuste para permitir conexões do frontend
      methods: ['GET', 'POST'],
    },
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  io.on('connection', (socket) => {
    console.log(`🔌 Cliente conectado: ${socket.id}`);

    socket.on('subscribe-vehicle', (vehicleId) => {
      socket.join(`vehicle:${vehicleId}`);
      console.log(`📌 Cliente ${socket.id} inscrito no veículo ${vehicleId}`);
    });

    socket.on('disconnect', () => {
      console.log(`❌ Cliente desconectado: ${socket.id}`);
    });
  });

  // 3. Usa a porta do Render (PORT) em produção, ou a WS_PORT localmente
  const port = Number(process.env.PORT) || Number(env.WS_PORT) || 3001;

  httpServer.listen(port, '0.0.0.0', () => {
    console.log(`🔄 HTTP Healthcheck & Socket.IO rodando na porta ${port}`);
  });

  return io;
}

export function emitVehicleUpdate(data: any) {
  if (!io) return;
  io.to(`vehicle:${data.vehicleId}`).emit('vehicle-update', data);
  io.emit('vehicle-update', data);
}

export function emitAlert(alert: any) {
  if (!io) return;
  io.emit('alert', alert);
}
