# PR Pilot Dashboard

Engineering dashboard for PR Pilot — automated pull request reviewer with line-level bug validation, inline diff comments, audit timelines, and architectural backlog telemetry.

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Production build
npm run build
```

Open [http://localhost:3000](http://localhost:3000) to view the dashboard.

## Key Features

- **PR Overview & Bug Tracking**: Real-time list of pull requests with line-anchored bug highlights.
- **Code Review & Diffs**: Unified diff hunks with PR Pilot inline comments and 1-click fix copy.
- **Issue Categories & Labels**: Multi-criteria categorization (`#bug`, `#critical`, `#security`, `#enhancement`).
- **Audit Timeline**: Chronological log of review actions with exact UTC timestamps.
- **Architecture RFCs**: Telemetry-driven technical debt and system evolution proposals.
