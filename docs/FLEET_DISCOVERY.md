# Fleet Management Platform Discovery

## Reference Audit — Samsara Console
- Persistent left-hand navigation with contextual highlights keeps primary workflows one click away; cards and tables adapt within a single content column.
- At-a-glance KPI tiles head each view, pairing iconography with concise metrics (utilization, fuel cost, safety score) and direct drill-down links.
- Map modules occupy prominent, balanced space, combining live vehicle markers, status filters, and alert chips stacked along the perimeter.
- Alert trays float near the map/metric zone, using color-coded severity tags and succinct remediation copy.
- Typography favors clean, high-contrast hierarchy (medium-weight headings, subtle body text) with ample white space and 4–8 px spacing rhythm.
- Secondary panels slide in as drawers for detail (vehicle history, maintenance logs) without losing parent context.

## MVP Requirements Baseline

### Core Workflows (Initial Scope)
- Fleet overview dashboard with real-time vehicle states, alert summary, and key performance tiles.
- Vehicle detail profile, including live telematics feed, maintenance schedule, documentation vault, and driver assignment history.
- Maintenance management: plan/track service events, generate reminders, record outcomes, and manage vendor interactions.
- Compliance & safety checks: daily inspection forms, defect reporting, and audit-ready historical logs.
- Dispatch visibility: route timelines, ETA adjustments, customer notification triggers, and exception handling.

### Personas & Objectives
- **Fleet Manager**: maximize utilization, control maintenance cost, ensure compliance readiness.
- **Dispatcher/Operations Coordinator**: monitor routes, act on exceptions, communicate ETAs.
- **Technician/Maintenance Lead**: receive scheduled tasks, log service details, track parts inventory.
- **Driver**: conduct inspections, report incidents, receive route adjustments (mobile-friendly touchpoints).

### Success Metrics (Stage-Gated)
- Uptime / availability ≥ 98% for tracked assets.
- On-time delivery adherence ≥ 95% within two months of go-live.
- Maintenance overdue rate reduced by ≥ 30% via reminder workflows.
- Compliance audit readiness (all required forms and inspections logged, zero missing records) at pilot completion.
- UI quality guard score ≥ 0.85 and zero unresolved accessibility violations before each release.

## Project Charter — "No Tech Debt" Policy

### Purpose & Scope
Deliver a Samsara-inspired, Apple-grade fleet management console that scales from 10 to 10,000 vehicles, integrates telematics, and enforces maintenance/compliance rigor while offering demo-ready synthetic data.

### Principles & Constraints
- Adhere to `/app/ui/tokens.ts` and `/app/ui/contracts.json`; no raw spacing/color values.
- UI limited to English; maintain Apple-style clarity, minimal CTAs (≤3 per view), titles ≤ 60 characters.
- Firebase stack (Auth, Firestore, Functions, Hosting) with Google login via Firebase.
- Every feature passes automated gates: `cursor ui:lint`, `cursor ui:a11y`, `cursor ui:shots`, `cursor ui:diff`, `cursor ui:guard`.
- Document decisions, data models, and API contracts alongside implementation to avoid knowledge gaps.
- New modules ship with monitoring hooks, tests, and rollback plans; no TODOs left unresolved.

### Stage Gates & Deliverables
1. **Discovery Sign-off**: Personas, workflows, charter (this document) approved.
2. **Design System Baseline**: Tokens, component library, Figma alignment with Samsara reference; UI lint guard passes.
3. **Architecture Readiness**: Data models, Firestore rules/indexes, auth flows reviewed and tested.
4. **Module Completion**: Each feature branch must include unit/integration tests, screenshots, and documentation updates.
5. **Release Readiness**: CI green, manual regression as needed, synthetic data scenario validated.

### Assumptions & Dependencies
- Reliable telematics data source (live or simulated) available for integration; synthetic generator for demos delivered by final stage.
- Firebase quotas sufficient for scale; Vertex AI / generative services available for UI guard agents.
- Stakeholders provide timely feedback on workflows and compliance requirements.

### Risk Register (Initial)
- **Telematics Integration Complexity**: Mitigate with early schema definition and mock feeds; prioritize abstraction layers.
- **Scope Creep**: Lock stage objectives, require change-control review for new features.
- **Performance at Scale**: Implement load testing and Firestore index audits per module.
- **Security & Compliance**: Embed SDL practices, periodic rule reviews, and monitoring alerts.

---
Next step: build the design reference board and tokenized design system aligning with these findings.
