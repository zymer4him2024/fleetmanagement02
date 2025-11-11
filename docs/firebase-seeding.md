# Firestore Seeding Guide

Use the provided seed script to load baseline dashboard data into Firestore.

## Prerequisites

1. Create a Firebase service account with Firestore access.
2. Download the JSON key and set the `GOOGLE_APPLICATION_CREDENTIALS` environment variable to its path.

```bash
export GOOGLE_APPLICATION_CREDENTIALS="/absolute/path/to/service-account.json"
```

3. Ensure dependencies are installed:

```bash
npm install
```

## Seed Command

```bash
npm run seed:data
```

This command runs `scripts/seed.ts` via `tsx` and writes the contents of `data/dashboardSeed.json` into the `kpis`, `alerts`, and `activities` collections. Pass an alternate JSON file path as an argument if you need different data:

```bash
npm run seed:data -- ./data/anotherSeed.json
```

## JSON Structure

See `data/dashboardSeed.json` for the expected shape. Each collection requires an `id` field per entry.

- `kpis`: dashboard metrics with delta values.
- `alerts`: active fleet alerts; timestamps should be ISO strings.
- `activities`: live activity rows shown in the dashboard.

After seeding, run the app and sign in to view the data.
