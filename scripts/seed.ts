import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initializeApp, applicationDefault, getApps } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dataArg = process.argv[2];
const dataPath = dataArg
  ? path.resolve(process.cwd(), dataArg)
  : path.resolve(__dirname, '../data/dashboardSeed.json');

if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) {
  console.error(
    'GOOGLE_APPLICATION_CREDENTIALS environment variable is required to seed Firestore.\n' +
      'Provide a service account key JSON file path. See docs/firebase-seeding.md.'
  );
  process.exit(1);
}

if (!getApps().length) {
  initializeApp({
    credential: applicationDefault(),
  });
}

const db = getFirestore();

type SeedData = {
  kpis: Array<{
    id: string;
    label: string;
    value: string;
    delta?: { value: string; tone: 'positive' | 'negative' | 'neutral' };
  }>;
  alerts: Array<{
    id: string;
    title: string;
    description: string;
    severity: 'critical' | 'high' | 'medium' | 'low';
    timestamp: string;
  }>;
  activities: Array<{
    id: string;
    vehicle: string;
    driver: string;
    route: string;
    status: 'On Route' | 'Idle' | 'At Depot' | 'Delayed';
    eta: string;
  }>;
  maintenanceLogs?: Array<{
    vehicleId: string;
    tasks: Array<{
      id: string;
      type: string;
      status: 'Scheduled' | 'Completed' | 'Overdue' | 'Pending';
      dueDate: string;
      notes?: string;
    }>;
  }>;
};

const toTimestamp = (value: string) => Timestamp.fromDate(new Date(value));

async function seed() {
  const raw = readFileSync(dataPath, 'utf-8');
  const data = JSON.parse(raw) as SeedData;

  const kpiWrites = data.kpis.map((kpi) =>
    db.collection('kpis').doc(kpi.id).set({
      label: kpi.label,
      value: kpi.value,
      delta: kpi.delta ?? null,
    })
  );

  const alertWrites = data.alerts.map((alert) =>
    db.collection('alerts').doc(alert.id).set({
      title: alert.title,
      description: alert.description,
      severity: alert.severity,
      timestamp: toTimestamp(alert.timestamp),
    })
  );

  const activityWrites = data.activities.map((activity) =>
    db.collection('activities').doc(activity.id).set({
      vehicle: activity.vehicle,
      driver: activity.driver,
      route: activity.route,
      status: activity.status,
      eta: activity.eta,
      updatedAt: Timestamp.now(),
    })
  );

  const maintenanceWrites = (data.maintenanceLogs ?? []).flatMap((entry) =>
    entry.tasks.map((task) =>
      db.collection('maintenanceLogs').doc(task.id).set({
        vehicleId: entry.vehicleId,
        type: task.type,
        status: task.status,
        dueDate: toTimestamp(task.dueDate),
        notes: task.notes ?? '',
        updatedAt: Timestamp.now(),
      })
    )
  );

  await Promise.all([...kpiWrites, ...alertWrites, ...activityWrites, ...maintenanceWrites]);

  console.log('✅ Seed data written to Firestore.');
}

seed().catch((error) => {
  console.error('❌ Failed to seed Firestore', error);
  process.exit(1);
});
