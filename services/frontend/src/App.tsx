import { useSocket  } from './hooks/useSocket';
import { Map } from './components/Map';
import { AlertsPanel } from './components/AlertsPanel';
import { useWakeupServices } from './hooks/useWakeupServices';

function App() {
  const { vehicles, alerts, isConnected } = useSocket();
  const hasVehicles = Object.keys(vehicles).length > 0; // ou vehicles.length > 0, conforme seu estado
  const { isWakingUp, elapsedSeconds } = useWakeupServices(hasVehicles, isConnected);

  return (
    <div style={{ position: 'relative', height: '100vh', width: '100vw' }}>
      {isWakingUp && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[9999] flex items-center gap-3 bg-slate-900/95 text-white px-5 py-3 rounded-xl shadow-2xl border border-slate-700 backdrop-blur-sm">
          <span className="h-3 w-3 rounded-full bg-amber-400 animate-ping" />
          <div className="text-sm">
            <p className="font-medium">
              Acordando microsserviços na nuvem ({elapsedSeconds}s)...
            </p>
            <p className="text-xs text-slate-400">
              Instâncias gratuitas em cold start. A frota aparecerá no mapa em até 45s.
            </p>
          </div>
        </div>
      )}
      <Map vehicles={vehicles} />
      <AlertsPanel alerts={alerts} />
      <div style={{
        position: 'absolute',
        bottom: 20,
        left: 20,
        backgroundColor: 'rgba(0,0,0,0.7)',
        color: 'white',
        padding: '8px 16px',
        borderRadius: 20,
        fontSize: '0.9rem',
        zIndex: 1000,
      }}>
        🚗 Veículos ativos: {Object.keys(vehicles).length}
      </div>
    </div>
  );
}

export default App;