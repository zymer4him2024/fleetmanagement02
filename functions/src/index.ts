import { onRequest } from 'firebase-functions/v2/https';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import { setGlobalOptions } from 'firebase-functions/v2/options';
import * as logger from 'firebase-functions/logger';
import * as admin from 'firebase-admin';
import { z } from 'zod';

setGlobalOptions({ region: 'us-central1', memory: '256MiB', timeoutSeconds: 30 });

if (!admin.apps.length) {
  admin.initializeApp();
}

const db = admin.firestore();

const telemetrySchema = z.object({
  vehicleId: z.string().min(1),
  routeId: z.string().min(1),
  driver: z.string().min(1),
  route: z.string().min(1),
  status: z.enum(['On Route', 'Idle', 'At Depot', 'Delayed']),
  eta: z.string().min(1),
  position: z.object({
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
    speedKph: z.number().nonnegative(),
    heading: z.number().min(0).max(360),
    recordedAt: z.string().datetime().optional(),
  }),
});

const resolveApiKey = () => {
  const explicit = process.env.TELEMETRY_API_KEY ?? process.env.INGESTION_API_KEY;
  const configVar = process.env.INGESTION_APIKEY;
  return explicit ?? configVar ?? null;
};

export const ingestTelemetry = onRequest(async (req, res) => {
  if (req.method !== 'POST') {
    res.set('Allow', 'POST');
    res.status(405).send({ error: 'Method not allowed' });
    return;
  }

  const expectedApiKey = resolveApiKey();
  if (!expectedApiKey) {
    logger.warn('Telemetry API key is not configured. Rejecting request.');
    res.status(500).send({ error: 'Ingestion API is not configured' });
    return;
  }

  const providedKey = (req.header('x-api-key') ?? req.query.apiKey) as string | undefined;
  if (!providedKey || providedKey !== expectedApiKey) {
    res.status(401).send({ error: 'Unauthorized' });
    return;
  }

  try {
    const parsed = telemetrySchema.parse(req.body);
    const recordedAt = parsed.position.recordedAt
      ? new Date(parsed.position.recordedAt)
      : new Date();

    const vehicleRef = db.collection('vehicles').doc(parsed.vehicleId);
    const routeRef = db.collection('routeSegments').doc(parsed.vehicleId);
    const positionRef = db.collection('vehiclePositions').doc(parsed.vehicleId);
    const activityRef = db.collection('activities').doc(parsed.vehicleId);

    const positionPayload = {
      vehicleId: parsed.vehicleId,
      routeId: parsed.routeId,
      latitude: parsed.position.latitude,
      longitude: parsed.position.longitude,
      heading: parsed.position.heading,
      speedKph: parsed.position.speedKph,
      recordedAt: admin.firestore.Timestamp.fromDate(recordedAt),
    };

    const vehiclePayload = {
      name: parsed.vehicleId,
      licensePlate: parsed.vehicleId,
      driver: parsed.driver,
      route: parsed.route,
      status: parsed.status,
      eta: parsed.eta,
      lastUpdated: admin.firestore.Timestamp.fromDate(recordedAt),
    };

    const routePayload = {
      vehicleId: parsed.vehicleId,
      status: parsed.status,
      eta: parsed.eta,
      polyline: admin.firestore.FieldValue.arrayUnion({
        latitude: parsed.position.latitude,
        longitude: parsed.position.longitude,
      }),
      startedAt: admin.firestore.Timestamp.fromDate(recordedAt),
    };

    await Promise.all([
      positionRef.set(positionPayload, { merge: true }),
      vehicleRef.set(vehiclePayload, { merge: true }),
      routeRef.set(routePayload, { merge: true }),
      activityRef.set(
        {
          vehicle: parsed.vehicleId,
          driver: parsed.driver,
          route: parsed.route,
          status: parsed.status,
          eta: parsed.eta,
          updatedAt: admin.firestore.Timestamp.fromDate(recordedAt),
        },
        { merge: true }
      ),
    ]);

    logger.info('Telemetry ingested', { vehicleId: parsed.vehicleId });
    res.status(200).send({ ok: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      logger.warn('Telemetry validation failed', error.flatten());
      res.status(400).send({ error: 'Invalid payload', details: error.flatten() });
      return;
    }

    logger.error('Unexpected telemetry ingestion error', error);
    res.status(500).send({ error: 'Internal error' });
  }
});

const STALE_MINUTES = 10;

export const cleanupStaleTelemetry = onSchedule('every 15 minutes', async () => {
  const cutoff = new Date(Date.now() - STALE_MINUTES * 60 * 1000);
  const cutoffTimestamp = admin.firestore.Timestamp.fromDate(cutoff);

  const stalePositions = await db
    .collection('vehiclePositions')
    .where('recordedAt', '<', cutoffTimestamp)
    .get();

  if (!stalePositions.empty) {
    const batch = db.batch();
    stalePositions.docs.forEach((docSnap) => batch.delete(docSnap.ref));
    await batch.commit();
    logger.info(`Removed ${stalePositions.size} stale telemetry positions`);
  }
});

const alertCollection = () => db.collection('alerts');

const upsertAlert = async (
  id: string,
  alert: {
    title: string;
    description: string;
    severity: 'critical' | 'high' | 'medium' | 'low';
    vehicleId: string;
  }
) => {
  await alertCollection()
    .doc(id)
    .set(
      {
        ...alert,
        timestamp: admin.firestore.Timestamp.now(),
        resolved: false,
      },
      { merge: true }
    );
};

const acknowledgeAlert = async (id: string) => {
  await alertCollection().doc(id).set({ resolved: true }, { merge: true });
};

export const evaluateVehicleAlerts = onSchedule('every 5 minutes', async () => {
  const vehiclesSnapshot = await db.collection('vehicles').get();
  const maintenanceSnapshot = await db.collection('maintenanceLogs').get();

  const maintenanceByVehicle = maintenanceSnapshot.docs.reduce<Record<string, { overdue: number; pending: number }>>(
    (acc, docSnap) => {
      const data = docSnap.data();
      const vehicleId = data.vehicleId as string | undefined;
      if (!vehicleId) {
        return acc;
      }
      const dueDate = data.dueDate as admin.firestore.Timestamp | undefined;
      const status = (data.status as string | undefined)?.toLowerCase();
      const due = dueDate?.toDate();
      const isOverdue = due ? due.getTime() < Date.now() : false;
      if (!acc[vehicleId]) {
        acc[vehicleId] = { overdue: 0, pending: 0 };
      }
      if (isOverdue || status === 'overdue') {
        acc[vehicleId].overdue += 1;
      } else if (status === 'pending' || status === 'scheduled') {
        acc[vehicleId].pending += 1;
      }
      return acc;
    },
    {}
  );

  for (const vehicleDoc of vehiclesSnapshot.docs) {
    const vehicleId = vehicleDoc.id;
    const data = vehicleDoc.data();
    const status = (data.status as string | undefined) ?? 'Idle';

    if (status.toLowerCase() === 'delayed') {
      await upsertAlert(`delay-${vehicleId}`, {
        title: `Delay detected for ${vehicleId}`,
        description: `${vehicleId} is currently delayed. Check route and ETA updates.`,
        severity: 'high',
        vehicleId,
      });
    } else {
      await acknowledgeAlert(`delay-${vehicleId}`);
    }

    const maintenance = maintenanceByVehicle[vehicleId];
    if (maintenance?.overdue) {
      await upsertAlert(`maintenance-${vehicleId}`, {
        title: `${maintenance.overdue} maintenance task(s) overdue for ${vehicleId}`,
        description: `${vehicleId} has ${maintenance.overdue} overdue tasks. Address immediately to avoid downtime.`,
        severity: 'critical',
        vehicleId,
      });
    } else {
      await acknowledgeAlert(`maintenance-${vehicleId}`);
    }
  }

  logger.info('Vehicle alert evaluation completed');
});
