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
    if (!isWakingUp) return;

    const pingServices = () => {
      SERVICE_URLS.forEach((url) => {
        fetch(url, { mode: 'no-cors', cache: 'no-store' }).catch(() => {});
      });
    };

    pingServices();
    const wakeInterval = setInterval(pingServices, 10000);
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    return () => {
      clearInterval(wakeInterval);
      clearInterval(timer);
    };
  }, [isWakingUp]);

  useEffect(() => {
    if (isSocketConnected && hasVehicles) {
      setIsWakingUp(false);
    }
  }, [isSocketConnected, hasVehicles]);

  return { isWakingUp, elapsedSeconds };
}