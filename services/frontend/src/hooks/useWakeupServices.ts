import { useEffect, useState } from 'react';

const SERVICE_URLS = [
  import.meta.env.VITE_GATEWAY_URL,
  import.meta.env.VITE_TELEMETRY_URL,
  import.meta.env.VITE_ALERTS_URL,
  import.meta.env.VITE_SIMULATOR_URL,
].filter(Boolean) as string[];

export function useWakeupServices(hasVehicles: boolean, isSocketConnected: boolean) {
  const [isWakingUp, setIsWakingUp] = useState(true);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    // Dispara o wake-up em paralelo para todos os microsserviços
    SERVICE_URLS.forEach((url) => {
      fetch(url, { mode: 'no-cors', cache: 'no-store' }).catch(() => {
        // Ignora erros de rede durante o cold start
      });
    });

    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Esconde o banner automaticamente assim que o socket conectar e houver veículos no mapa
  useEffect(() => {
    if (isSocketConnected && hasVehicles) {
      setIsWakingUp(false);
    }
  }, [isSocketConnected, hasVehicles]);

  return { isWakingUp, elapsedSeconds };
}