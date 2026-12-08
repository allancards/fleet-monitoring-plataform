import 'dotenv/config';

export const config = {
  GATEWAY_URL: process.env.API_URL || process.env.GATEWAY_URL || 'http://localhost:3000/api/v1',
  VEHICLES: [
    { id: 'veh-001', name: 'Caminhão 1', lat: -23.5505, lng: -46.6333 },
    { id: 'veh-002', name: 'Caminhão 2', lat: -23.5600, lng: -46.6400 },
    { id: 'veh-003', name: 'Caminhão 3', lat: -23.5400, lng: -46.6200 },
    { id: 'veh-004', name: 'Van 1', lat: -23.5700, lng: -46.6500 },
    { id: 'veh-005', name: 'Caminhão 4', lat: -23.5550, lng: -46.6280 },
    { id: 'veh-006', name: 'Van 2', lat: -23.5650, lng: -46.6450 },
  ],
  INTERVAL_MS: Number(process.env.INTERVAL_MS) || 5000,
  MOVEMENT_RANGE: 0.002,
};