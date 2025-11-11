# Telemetry Ingestion Pipeline

This project now exposes a Cloud Function endpoint that accepts live telemetry payloads and writes them to Firestore.

## Deployment

1. Install dependencies for the functions workspace:
   ```bash
   cd functions
   npm install
   ```
2. Set a private API key for ingestion (replace `YOUR_SECRET_KEY`):
   ```bash
   firebase functions:config:set ingestion.apikey="YOUR_SECRET_KEY"
   ```
3. Build and deploy the functions from the project root:
   ```bash
   cd ..
   npm run --prefix functions build
   firebase deploy --only functions
   ```
   > Tip: `npm run deploy --prefix functions` will run the build + deploy scripts defined in `functions/package.json`.

## HTTP Endpoint

- URL structure: `https://<region>-<project>.cloudfunctions.net/ingestTelemetry`
- Method: `POST`
- Headers: `Content-Type: application/json`, `x-api-key: YOUR_SECRET_KEY`
- Body schema:
  ```json
  {
    "vehicleId": "vehicle-tx-204",
    "routeId": "vehicle-tx-204",
    "driver": "A. Martinez",
    "route": "Dallas → Austin",
    "status": "On Route",
    "eta": "12:45 PM",
    "position": {
      "latitude": 32.7767,
      "longitude": -96.797,
      "speedKph": 64.5,
      "heading": 180.0,
      "recordedAt": "2025-11-09T18:22:00.000Z"
    }
  }
  ```

The function validates the payload, upserts the `vehicles`, `routeSegments`, `vehiclePositions`, and `activities` documents, and ignores requests lacking the configured API key.

## Scheduled Cleanup

The `cleanupStaleTelemetry` Cloud Function runs every 15 minutes to remove vehicle position documents older than 10 minutes. Adjust the `STALE_MINUTES` constant in `functions/src/index.ts` if you need a different retention window.

## Local Testing

Run the emulator (requires Java installed) with:
```bash
npm run --prefix functions serve
```
Then send a request to the emulator endpoint printed in the console. Remember to include the `x-api-key` header matching your local `ingestion.apikey` config.

## Automated Alert Rules

A scheduled function (`evaluateVehicleAlerts`) runs every 5 minutes and automatically maintains alert documents in Firestore:

- `delay-<vehicleId>` is created/updated whenever a vehicle reports `status === "Delayed"`; it is resolved when the vehicle returns to a healthy state.
- `maintenance-<vehicleId>` is created when one or more maintenance tasks are overdue; the alert is resolved once no overdue tasks remain.

Only unresolved alerts are surfaced in the dashboard. Adjust thresholds or add new rules inside `functions/src/index.ts`.
