import { useEffect, useState } from 'react';
import { socket } from '../services/socket';
import type { VehicleState, Alert } from '../types';

const MAX_ALERTS = 10;

export function useSocket() {
  const [vehicles, setVehicles] = useState<Record<string, VehicleState>>({});
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
  //   const onConnect = () => setIsConnected(true);
  // const onDisconnect = () => setIsConnected(false);
    
    const onConnect = () => {
      console.log('✅ Socket conectado') 
      setIsConnected(true);
    }

    const onDisconnect = (reason: string) => {
      console.log('❌ Socket desconectado:', reason);
      setIsConnected(false)
    }
    const onConnectError = (err: Error) => console.error('🚨 Erro de conexão:', err);

    const onVehicleUpdate = (data: any) => {
      setVehicles(prev => ({
        ...prev,
        [data.vehicleId]: {
          vehicleId: data.vehicleId,
          lat: data.latitude,
          lng: data.longitude,
          speed: data.speed,
          ignition: data.ignition,
          lastUpdate: data.timestamp,
        },
      }));
    };

    // Escuta os alertas emitidos pelo worker-alerts (io.emit('alert', ...))
    const onAlert = (alert: Alert) => {
      // Mais recentes primeiro, limitando o tamanho da lista
      setAlerts(prev => [alert, ...prev].slice(0, MAX_ALERTS));
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('connect_error', onConnectError);
    socket.on('vehicle-update', onVehicleUpdate);
    socket.on('alert', onAlert);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('connect_error', onConnectError);
      socket.off('vehicle-update', onVehicleUpdate);
      socket.off('alert', onAlert);
    };
  }, []);

  return { vehicles, alerts, isConnected };
}
