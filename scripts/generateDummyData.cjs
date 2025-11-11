const fs = require('fs');

function randomFloat(min, max) {
  return Math.random() * (max - min) + min;
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomChoice(arr) {
  return arr[randomInt(0, arr.length - 1)];
}

const routes = [
  'Terminal 1 → Educandos',
  'Ponta Negra Loop',
  'Distrito Industrial → Centro',
  'Compensa → Centro',
  'Cidade Nova Circular',
  'Dom Pedro → Centro',
  'Petrobras → Aleixo',
  'Cidade de Deus → Centro',
  'Parque 10 Circular',
  'São Raimundo → Centro',
  'Distrito Industrial II Loop',
  'Morro da Liberdade → Centro',
  'Zona Leste Express',
  'Vila da Prata → Centro',
  'Colônia Antônio Aleixo Express',
  'Cidade Nova → Vieiralves',
  'Flores Circular',
  'Alvorada → Centro',
  'Tarumã-Açu → Centro',
  'Japiim Circular',
  'Compensa Express',
  'São José → Centro',
  'Parque das Nações → Centro',
  'Aleixo → Vieiralves',
  'Cidade Nova → Distrito Industrial',
  'Ponta Negra Marina Shuttle',
  'Flores → Centro',
  'São Jorge Circular',
  'Vila Buriti → Centro',
  'Mauazinho → Centro',
  'Armando Mendes → Centro',
  'Nova Esperança Loop',
  'Colônia Terra Nova → Centro',
  'Nova Vitória → Centro',
  'Puraquequara → Centro',
  'Coroado → Centro',
  'São Lázaro → Centro',
  'Distrito Industrial II → Centro',
  'Adrianópolis Circular',
  'Redenção → Centro',
  'Chapada Shuttle',
  'Novo Aleixo → Centro',
  'Centro → Distrito Industrial Express',
  'Educandos Circular',
  'São Francisco → Centro',
  'Jorge Teixeira → Centro',
  'Cidade Nova → Cachoeirinha',
  'Alfredo Nascimento → Centro',
  'Educandos → Praça da Saudade',
  'Cidade Nova → São José'
];

const driverFirst = ['A.', 'B.', 'C.', 'D.', 'E.', 'F.', 'G.', 'H.', 'I.', 'J.', 'K.', 'L.', 'M.', 'N.', 'O.', 'P.', 'Q.', 'R.', 'S.', 'T.', 'U.', 'V.', 'W.', 'X.', 'Y.', 'Z.'];
const driverLast = ['Oliveira', 'Souza', 'Lima', 'Santos', 'Pereira', 'Carvalho', 'Albuquerque', 'Monteiro', 'Ramos', 'Silva', 'Fernandes', 'Nascimento', 'Azevedo', 'Pontes', 'Costa', 'Alves', 'Martins', 'Teixeira', 'Pimentel', 'Brito', 'Gonçalves', 'Cardoso', 'Barbosa', 'Paiva', 'Farias', 'Rocha', 'Guimarães', 'Teles', 'Castro', 'Lopes', 'Melo', 'Menezes', 'Leite', 'Ferreira', 'Gomes', 'Peixoto', 'Vasques', 'Cunha', 'Rezende', 'Dias', 'Ribeiro', 'Barros', 'Matos', 'Brandão', 'Amorim', 'Cordeiro', 'Paes', 'Dutra', 'Correia', 'Queiroz'];

const statuses = ['On Route', 'On Route', 'On Route', 'On Route', 'On Route', 'On Route', 'Delayed', 'Idle'];
const etaTimes = ['08:12', '08:19', '08:25', '08:31', '08:36', '08:43', '08:52', '08:58', '09:05', '09:12'];

const maintenanceTypes = ['Brake Inspection', 'Oil Change', 'Air Filter', 'Wheel Alignment', 'Cooling System', 'Transmission Check', 'Battery Test', 'Suspension Check', 'Cleaning'];
const maintenanceStatus = ['Scheduled', 'Completed', 'Overdue', 'Pending'];

const baseLat = -3.119027;
const baseLng = -60.021731;

function randomCoords(lat, lng, radiusKm = 8) {
  const radiusDeg = radiusKm / 111;
  const u = Math.random();
  const v = Math.random();
  const w = radiusDeg * Math.sqrt(u);
  const t = 2 * Math.PI * v;
  const latOffset = w * Math.cos(t);
  const lngOffset = w * Math.sin(t) / Math.cos(lat * Math.PI / 180);
  return {
    latitude: parseFloat((lat + latOffset).toFixed(6)),
    longitude: parseFloat((lng + lngOffset).toFixed(6)),
  };
}

function randomPolyline(lat, lng) {
  const points = [randomCoords(lat, lng)];
  const segmentCount = randomInt(4, 7);
  for (let i = 1; i < segmentCount; i++) {
    const prev = points[i - 1];
    const next = randomCoords(prev.latitude, prev.longitude, randomFloat(0.2, 1.5));
    points.push(next);
  }
  return points;
}

const kpiData = [
  { id: 'utilization', label: 'Utilization', value: `${randomInt(80, 92)}%`, delta: { value: `+${(Math.random() * 5).toFixed(1)}%`, tone: 'positive' } },
  { id: 'activeFleet', label: 'Active vehicles', value: `${randomInt(85, 100)}`, delta: { value: `${randomInt(-5, 5)} idle`, tone: Math.random() > 0.5 ? 'positive' : 'negative' } },
  { id: 'maintenanceDue', label: 'Maintenance due', value: `${randomInt(10, 20)}`, delta: { value: `${Math.random() > 0.5 ? '+' : '-'}${randomInt(1, 4)} overdue`, tone: Math.random() > 0.5 ? 'negative' : 'positive' } },
  { id: 'fuelCost', label: 'Fuel cost (30d)', value: `R$${randomInt(380, 450)}K`, delta: { value: `${Math.random() > 0.5 ? '-' : '+'}${(Math.random() * 3).toFixed(1)}%`, tone: Math.random() > 0.5 ? 'positive' : 'negative' } }
];

const activities = [];
const maintenanceLogs = [];
const telemetryVehicles = [];

for (let i = 1; i <= 100; i++) {
  const id = `bus-${String(i).padStart(3, '0')}`;
  const route = randomChoice(routes);
  const status = randomChoice(statuses);
  const eta = status === 'On Route' ? randomChoice(etaTimes) : '—';
  const driver = `${randomChoice(driverFirst)} ${randomChoice(driverLast)}`;
  const coords = randomCoords(baseLat, baseLng, 10);

  activities.push({
    id,
    vehicle: `Manaus ${String(i).padStart(3, '0')}`,
    driver,
    route,
    status,
    eta: status === 'On Route' ? eta : status === 'Delayed' ? `${randomChoice(etaTimes)} (+${randomInt(3, 10)}m)` : '—'
  });

  const tasks = [];
  const taskCount = randomInt(1, 2);
  for (let t = 0; t < taskCount; t++) {
    tasks.push({
      id: `maint-${id}-${t + 1}`,
      type: randomChoice(maintenanceTypes),
      status: randomChoice(maintenanceStatus),
      dueDate: `2025-11-${String(randomInt(5, 25)).padStart(2, '0')}`,
      notes: Math.random() > 0.6 ? 'Check performance metrics' : ''
    });
  }
  maintenanceLogs.push({ vehicleId: id, tasks });

  telemetryVehicles.push({
    id,
    name: `Manaus ${String(i).padStart(3, '0')}`,
    licensePlate: `MXA-${String(i).padStart(4, '0')}`,
    driver,
    route,
    status,
    eta: status === 'On Route' ? eta : status === 'Delayed' ? `${randomChoice(etaTimes)} (+${randomInt(3, 10)}m)` : '—',
    polyline: randomPolyline(coords.latitude, coords.longitude)
  });
}

const dashboardSeed = {
  kpis: kpiData,
  alerts: [],
  activities,
  maintenanceLogs
};

const telemetryRoutes = {
  updateIntervalMs: 5000,
  vehicles: telemetryVehicles
};

fs.writeFileSync('data/dashboardSeed.json', JSON.stringify(dashboardSeed, null, 2));
fs.writeFileSync('data/telemetryRoutes.json', JSON.stringify(telemetryRoutes, null, 2));

console.log('Dummy data generated for 100 vehicles.');
