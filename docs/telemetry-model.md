# Telemetry Data Model

## Collections Overview

- `vehicles`
  - `name`: display name, e.g., "TX-204"
  - `licensePlate`: official plate number
  - `driver`: current assigned driver
  - `status`: one of `"On Route" | "Idle" | "At Depot" | "Delayed"`
  - `lastUpdated`: ISO timestamp string

- `vehiclePositions`
  - `vehicleId`: reference to `vehicles` document
  - `routeId`: reference to active route segment
  - `latitude`, `longitude`: decimal degrees
  - `speedKph`, `heading`: numeric telemetry metadata
  - `recordedAt`: ISO timestamp

- `routeSegments`
  - `vehicleId`: associated vehicle
  - `status`: mirrors activity status
  - `eta`: friendly ETA string
  - `polyline`: array of `{ latitude, longitude }` points representing path
  - `startedAt`: ISO timestamp the segment began

## Usage

- `vehiclePositions` stores time-series data for map playback.
- `routeSegments` describes the polyline used for rendering routes.
- Dashboard derives activity table from `vehicles` collection and listens to `vehiclePositions` for live updates.

A simulation script will write to these collections to demonstrate live telemetry.

## Simulation

Run the telemetry simulator to push mock GPS updates into Firestore:

```bash
export GOOGLE_APPLICATION_CREDENTIALS="/absolute/path/to/service-account.json"
npm run simulate:telemetry
```

The simulator reads `data/telemetryRoutes.json` by default and writes to the `vehicles`, `routeSegments`, and `vehiclePositions` collections, updating positions every few seconds. Pass an alternate JSON path as an argument to stream different routes:

```bash
npm run simulate:telemetry -- ./data/customRoutes.json
```

Stop the simulation with `Ctrl+C`.
