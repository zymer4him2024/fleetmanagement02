import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { applicationDefault, getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';

type TelemetryConfig = {
  updateIntervalMs: number;
  vehicles: Array<{
    id: string;
    name: string;
    licensePlate: string;
    driver: string;
    route: string;
    status: 'On Route' | 'Idle' | 'At Depot' | 'Delayed';
    eta: string;
    polyline: Array<{ latitude: number; longitude: number }>;
  }>;
};

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const configFile = process.argv[2]
  ? path.resolve(process.cwd(), process.argv[2])
  : path.resolve(__dirname, '../data/telemetryRoutes.json');

if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) {
  console.error(
    'GOOGLE_APPLICATION_CREDENTIALS must be set to a service account JSON before running telemetry simulation.'
  );
  process.exit(1);
}

if (!getApps().length) {
  initializeApp({
    credential: applicationDefault(),
  });
}

const db = getFirestore();

const config = JSON.parse(readFileSync(configFile, 'utf-8')) as TelemetryConfig;

if (!config.vehicles.length) {
  console.error('No vehicles defined in telemetry configuration.');
  process.exit(1);
}

const headingFromPoints = (
  current: { latitude: number; longitude: number },
  next: { latitude: number; longitude: number }
): number => {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const y = Math.sin(toRad(next.longitude - current.longitude)) * Math.cos(toRad(next.latitude));
  const x =
    Math.cos(toRad(current.latitude)) * Math.sin(toRad(next.latitude)) -
    Math.sin(toRad(current.latitude)) *
      Math.cos(toRad(next.latitude)) *
      Math.cos(toRad(next.longitude - current.longitude));
  const bearing = (Math.atan2(y, x) * 180) / Math.PI;
  return (bearing + 360) % 360;
};

const randomSpeed = () => 50 + Math.random() * 15;

const interpolate = (
  from: { latitude: number; longitude: number },
  to: { latitude: number; longitude: number },
  steps: number
): Array<{ latitude: number; longitude: number }> => {
  const result: Array<{ latitude: number; longitude: number }> = [];
  for (let i = 0; i <= steps; i++) {
    const ratio = i / steps;
    result.push({
      latitude: from.latitude + (to.latitude - from.latitude) * ratio,
      longitude: from.longitude + (to.longitude - from.longitude) * ratio,
    });
  }
  return result;
};

(async () => {
  const intervals: NodeJS.Timeout[] = [];

  for (const vehicle of config.vehicles) {
    if (!vehicle.polyline.length) {
      console.warn(`Vehicle ${vehicle.id} has no polyline; skipping.`);
      continue;
    }

    // Expand polyline with interpolation for smooth movement
    const expandedPolyline: Array<{ latitude: number; longitude: number }> = [];
    for (let i = 0; i < vehicle.polyline.length; i++) {
      const current = vehicle.polyline[i];
      const next = vehicle.polyline[(i + 1) % vehicle.polyline.length];
      const interpolated = interpolate(current, next, 5); // 5 steps between each point (smoother with more frequent updates)
      expandedPolyline.push(...interpolated.slice(0, -1)); // avoid duplicating endpoints
    }

    const vehicleDoc = db.collection('vehicles').doc(vehicle.id);
    const routeDoc = db.collection('routeSegments').doc(vehicle.id);

    await vehicleDoc.set({
      name: vehicle.name,
      licensePlate: vehicle.licensePlate,
      driver: vehicle.driver,
      route: vehicle.route,
      status: vehicle.status,
      eta: vehicle.eta,
      lastUpdated: Timestamp.now().toDate().toISOString(),
    });

    await routeDoc.set({
      vehicleId: vehicle.id,
      status: vehicle.status,
      eta: vehicle.eta,
      polyline: vehicle.polyline,
      startedAt: Timestamp.now().toDate().toISOString(),
    });

    const maxIndex = expandedPolyline.length;
    
    // Random starting position (0-100% along the route)
    let index = Math.floor(Math.random() * maxIndex);
    
    // Random update interval per vehicle (1500-3000ms for variety)
    const vehicleUpdateInterval = 1500 + Math.floor(Math.random() * 1500);
    
    // Track current status (can change dynamically)
    let currentStatus = vehicle.status;
    let isPaused = false;
    let pauseCounter = 0;

    const interval = setInterval(async () => {
      // Occasional pause (simulate traffic lights, stops) - 5% chance per update
      if (!isPaused && Math.random() < 0.05) {
        isPaused = true;
        pauseCounter = 2 + Math.floor(Math.random() * 3); // Pause for 2-4 updates
        currentStatus = 'Idle';
      }

      // Resume after pause
      if (isPaused) {
        pauseCounter--;
        if (pauseCounter <= 0) {
          isPaused = false;
          currentStatus = vehicle.status; // Return to original status
        }
      }

      // Occasional status change (3% chance) - simulate delays
      if (!isPaused && Math.random() < 0.03) {
        const statusOptions: Array<'On Route' | 'Delayed'> = ['On Route', 'Delayed'];
        currentStatus = statusOptions[Math.floor(Math.random() * statusOptions.length)];
      }

      const point = expandedPolyline[index];
      const nextPoint = expandedPolyline[(index + 1) % maxIndex];

      const heading = headingFromPoints(point, nextPoint);
      // Speed varies based on status: Idle = 0, Delayed = 20-35, On Route = 50-65
      const speedKph = isPaused 
        ? 0 
        : currentStatus === 'Delayed' 
          ? 20 + Math.random() * 15 
          : randomSpeed();
      const recordedAt = new Date().toISOString();

      await db
        .collection('vehiclePositions')
        .doc(vehicle.id)
        .set({
          vehicleId: vehicle.id,
          routeId: vehicle.id,
          latitude: point.latitude,
          longitude: point.longitude,
          heading,
          speedKph,
          recordedAt,
        });

      await vehicleDoc.update({
        status: currentStatus,
        eta: vehicle.eta,
        lastUpdated: recordedAt,
      });

      // Only advance position if not paused
      if (!isPaused) {
        index = (index + 1) % maxIndex;
      }
    }, vehicleUpdateInterval); // Use per-vehicle interval instead of global

    intervals.push(interval);
    console.log(`🚚 Telemetry streaming started for ${vehicle.name} (${expandedPolyline.length} waypoints, ${vehicleUpdateInterval}ms interval, starting at position ${index})`);
  }

  console.log('Telemetry simulation running. Press Ctrl+C to exit.');

  const shutdown = () => {
    intervals.forEach((interval) => clearInterval(interval));
    console.log('Telemetry simulation stopped.');
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
})();
