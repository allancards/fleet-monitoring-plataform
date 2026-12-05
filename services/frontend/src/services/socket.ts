import { io, Socket } from 'socket.io-client';
import { env } from '../config/env';

export const socket: Socket = io(env.WS_URL, {
  transports: ['websocket'],
  autoConnect: true,
});

export function subscribeToVehicle(vehicleId: string) {
  socket.emit('subscribe-vehicle', vehicleId);
}