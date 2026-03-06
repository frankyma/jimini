# Jimini

A **Patient Encounter List** app with mock API integration. View a list of patient encounters and open detailed encounter information in a modal.

## Features

- **Encounter list** – Browse patient encounters fetched from a mock API
- **Encounter details** – Tap an encounter to view full details (patient info, date, type, etc.) in a modal
- **Mock API** – Uses SWR for data fetching against a simulated backend

## Decisions

- **Use of SWR for fetching**
  - Industry standard to use a fetching library (SWR, React Query, TanStack Query, etc.) instead of custom fetch + `useEffect`
  - SWR has built-in caching
  - SWR has built-in exponential backoff on failures; disabled here because it clashes with the Load More button (API failure rate is tuned up in this example). Will need to discuss with Product on tradeoffs
- **State management**
  - SWR acts as state manager for server-backed data
  - Local state for isolated UI (e.g. selected encounter)
  - Future: React Context for simple shared state; Redux (has one of the most robust tooling) for more complex global state
- **Virtualization**
  - Main branch is not virtualized; MUI Table handles ~150 rows without issue
  - Branch `virtualization` uses tanstack-virtual but has heavy custom styling
  - Future: consider MUI Data Grid or material-react-table (MUI + TanStack Table) for built-in virtualization
- **Testing**
  - Vitest unit tests for util functions
  - React Testing Library for component tests
  - Future: E2E browser testing (Cypress/Playwright) when wired to real API

## PHI Handling

This app displays Protected Health Information (PHI). The approach:

- **PHI fields** – `patientId`, `patientInitials`, `notes`, and `assessments` (scores) are treated as PHI
- **Data minimization** – Mock data uses patient initials instead of full names; no SSN, DOB, or address in the model
- **Logging** – All logging of encounter data must use `safeLogger.logEncounter()`, which redacts `patientId`, `patientInitials`, and `notes` before output. Never log raw encounter objects
- **In-memory only** – No persistence to localStorage or sessionStorage; SWR cache is cleared on navigation
- **Production considerations** – Real deployments should: HTTPS only, role-based access control, audit logging, and compliance with HIPAA (or equivalent) if applicable

## Build & Run

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Tests

```bash
npm run test
```

## Other Commands

```bash
npm run lint    # Run ESLint
npm run format  # Format code with Prettier
```
