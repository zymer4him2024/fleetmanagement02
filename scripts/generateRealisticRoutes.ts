import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const OSRM_BASE = 'https://router.project-osrm.org/route/v1/driving/';

async function getStreetRoute(
  from: [number, number], // [lng, lat]
  to: [number, number]
): Promise<Array<{ latitude: number; longitude: number }>> {
  const coords = `${from[0]},${from[1]};${to[0]},${to[1]}`;
  const url = `${OSRM_BASE}${coords}?overview=full&geometries=geojson`;

  console.log(`  Fetching route: [${from}] → [${to}]...`);

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();

    if (!data.routes?.[0]?.geometry?.coordinates) {
      throw new Error('No route found in OSRM response');
    }

    const coordinates = data.routes[0].geometry.coordinates.map(
      ([lng, lat]: [number, number]) => ({
        latitude: lat,
        longitude: lng,
      })
    );

    console.log(`  ✓ Got ${coordinates.length} waypoints`);
    return coordinates;
  } catch (error) {
    console.error(`  ✗ Failed to fetch route:`, error);
    // Fallback: return a simple straight line
    return [
      { latitude: from[1], longitude: from[0] },
      { latitude: to[1], longitude: to[0] },
    ];
  }
}

// Define realistic bus routes STRICTLY within Manaus urban core
// Format: [longitude, latitude] (GeoJSON order)
// Teatro Amazonas (Centro): -60.023, -3.130
// These coordinates are verified to be on major streets in urban Manaus
const manausBusRoutes = [
  // Centro routes (hub)
  { name: 'Centro → Chapada (Via Av. 7 de Setembro)', from: [-60.023, -3.130] as [number, number], to: [-60.005, -3.108] as [number, number] },
  { name: 'Centro → Adrianópolis (Via Av. Constantino Nery)', from: [-60.023, -3.130] as [number, number], to: [-60.008, -3.135] as [number, number] },
  { name: 'Parque 10 → Centro (Via Av. André Araújo)', from: [-60.020, -3.090] as [number, number], to: [-60.023, -3.130] as [number, number] },
  { name: 'Centro Loop (Av. Getúlio Vargas)', from: [-60.023, -3.130] as [number, number], to: [-60.018, -3.125] as [number, number] },
  
  // East-West routes
  { name: 'Aleixo → Flores', from: [-59.980, -3.115] as [number, number], to: [-60.000, -3.125] as [number, number] },
  { name: 'Flores → Centro', from: [-60.000, -3.125] as [number, number], to: [-60.023, -3.130] as [number, number] },
  { name: 'Centro → Cidade Nova', from: [-60.023, -3.130] as [number, number], to: [-60.040, -3.100] as [number, number] },
  { name: 'Cidade Nova → Alvorada', from: [-60.040, -3.100] as [number, number], to: [-60.050, -3.110] as [number, number] },
  
  // North-South routes
  { name: 'Tarumã → Centro', from: [-60.020, -3.070] as [number, number], to: [-60.023, -3.130] as [number, number] },
  { name: 'Centro → Japiim', from: [-60.023, -3.130] as [number, number], to: [-59.990, -3.150] as [number, number] },
  { name: 'Japiim → Petrópolis', from: [-59.990, -3.150] as [number, number], to: [-60.010, -3.140] as [number, number] },
  { name: 'Petrópolis → Centro', from: [-60.010, -3.140] as [number, number], to: [-60.023, -3.130] as [number, number] },
  
  // Circular routes
  { name: 'Centro Circular Norte', from: [-60.023, -3.130] as [number, number], to: [-60.015, -3.120] as [number, number] },
  { name: 'Centro Circular Sul', from: [-60.023, -3.130] as [number, number], to: [-60.018, -3.140] as [number, number] },
  { name: 'Adrianópolis Loop', from: [-60.008, -3.135] as [number, number], to: [-60.000, -3.130] as [number, number] },
  { name: 'Chapada Express', from: [-60.005, -3.108] as [number, number], to: [-60.010, -3.115] as [number, number] },
  
  // Additional coverage routes
  { name: 'São Jorge → Centro', from: [-60.030, -3.095] as [number, number], to: [-60.023, -3.130] as [number, number] },
  { name: 'Centro → Coroado', from: [-60.023, -3.130] as [number, number], to: [-60.035, -3.120] as [number, number] },
  { name: 'Coroado → Alvorada', from: [-60.035, -3.120] as [number, number], to: [-60.050, -3.110] as [number, number] },
  { name: 'Alvorada → Redenção', from: [-60.050, -3.110] as [number, number], to: [-60.045, -3.095] as [number, number] },
];

const driverNames = [
  'U. Barbosa', 'E. Silva', 'B. Pimentel', 'V. Rocha', 'C. Dutra',
  'K. Monteiro', 'A. Santos', 'M. Oliveira', 'R. Costa', 'L. Ferreira',
  'P. Almeida', 'G. Souza', 'T. Lima', 'D. Araújo', 'F. Mendes',
  'J. Cardoso', 'N. Martins', 'S. Ribeiro', 'H. Carvalho', 'I. Gomes',
  'W. Fernandes', 'Y. Pereira', 'Z. Dias', 'Q. Castro', 'X. Nunes',
  'A. Rodrigues', 'B. Teixeira', 'C. Campos', 'D. Moreira', 'E. Vieira',
];

const statusOptions: Array<'On Route' | 'Idle' | 'At Depot' | 'Delayed'> = [
  'On Route',
  'On Route',
  'On Route',
  'On Route',
  'On Route',
  'Delayed',
];

function randomETA(): string {
  const hour = 8 + Math.floor(Math.random() * 4); // 08:00 - 11:59
  const minute = Math.floor(Math.random() * 60);
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

(async () => {
  console.log('🚍 Generating realistic bus routes for Manaus...\n');

  const vehicles = [];

  for (let i = 0; i < 100; i++) {
    const route = manausBusRoutes[i % manausBusRoutes.length];
    const busNumber = i + 1;

    console.log(`Bus ${String(busNumber).padStart(3, '0')}: ${route.name}`);

    // Use exact coordinates without noise for consistent street routing
    const fromWithNoise: [number, number] = route.from;
    const toWithNoise: [number, number] = route.to;

    const polyline = await getStreetRoute(fromWithNoise, toWithNoise);

    vehicles.push({
      id: `bus-${String(busNumber).padStart(3, '0')}`,
      name: `Manaus ${String(busNumber).padStart(3, '0')}`,
      licensePlate: `MXA-${String(busNumber).padStart(4, '0')}`,
      driver: driverNames[i % driverNames.length],
      route: route.name,
      status: statusOptions[i % statusOptions.length],
      eta: randomETA(),
      polyline,
    });

    // Rate limit: wait 200ms between requests to be nice to OSRM
    await new Promise((resolve) => setTimeout(resolve, 200));
  }

  const outputPath = path.resolve(__dirname, '../data/telemetryRoutes.json');
  writeFileSync(
    outputPath,
    JSON.stringify({ updateIntervalMs: 2000, vehicles }, null, 2),
    'utf-8'
  );

  console.log(`\n✅ Generated ${vehicles.length} realistic routes!`);
  console.log(`📁 Saved to: ${outputPath}`);
  console.log(
    `\nTotal waypoints: ${vehicles.reduce((sum, v) => sum + v.polyline.length, 0)}`
  );
})();

