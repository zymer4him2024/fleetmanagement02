# Fleet UI Component Library Plan

## Goals
- Deliver Samsara-inspired components that respect `/app/ui/tokens.ts` and `/app/ui/contracts.json`.
- Maintain Apple-grade polish with minimal CTAs, clear hierarchy, and responsive behavior.
- Ensure every component ships with Storybook docs (later milestone), tests, and lint/a11y compliance.

## Foundation Layers
1. **Layout Shell**
   - `AppShell`: left nav, top header, content area.
   - `SidebarNav`: sections, active state, badges, collapsible groups.
   - `PageHeader`: title, breadcrumbs, quick actions (≤3 CTAs).
2. **Feedback & Alerts**
   - `AlertBanner`: severity styles (intent tokens), optional action button.
   - `Toast` system: non-blocking notifications with queue.
   - `StatusChip`: status labels for vehicles, compliance, maintenance.
3. **Data Displays**
   - `KpiTile`: metric cards with trend indicator and icon.
   - `DataTable`: sortable, filterable tables with virtualization support later.
   - `SummaryCard`: grouped content with headings and inline actions.
   - `Timeline`: chronological events (maintenance history, trip logs).
4. **Maps & Telemetry**
   - `FleetMap`: base map wrapper for markers, clusters, and overlays.
   - `VehicleMarker`: customizable iconography reflecting state.
   - `RoutePolyline`: draws trip paths with ETA annotations.
5. **Forms & Inputs**
   - Token-aligned `TextField`, `Select`, `DatePicker`, `Toggle`, `SegmentedControl`.
   - `FormSection` layout with description + fields.
6. **Navigation & Panels**
   - `TabNav`: horizontal/vertical tabs for detail views.
   - `DetailDrawer`: slide-in panel for vehicle/maintenance details.
   - `Stepper`: multi-step workflows (inspection checklists).
7. **Charts & Analytics**
   - `TrendChart` (line/area) for utilization/fuel.
   - `BarChart` for maintenance backlog or compliance status.
   - `Gauge` for health score / driver score.

## Documentation & Processes
- Each component directory: `index.ts`, component, styles (CSS-in-JS or tokens), tests, stories, README snippet.
- Lint & a11y checks enforced via npm scripts (`ui:lint`, `ui:a11y`).
- Visual regression baseline created via `ui:shots` and `ui:diff` when component stabilizes.
- Include usage guidelines referencing Samsara screenshots (stored in `docs/reference`).

## Roadmap Order (No Tech Debt)
1. Establish foundation (layout shell, typography, tokens usage helpers).
2. Implement navigation & KPI tiles for dashboard MVP.
3. Build telemetry map primitives with stubbed data.
4. Add data tables and drawers for detail workflows.
5. Extend to forms, alerts, and charts as subsequent sprints.

Next step: scaffold `src/components` structure and starter helpers guided by this plan.
