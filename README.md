# EDGE

**Know your edge. Prove your edge. Protect your edge.**

EDGE is a trading performance and intelligence workspace built around the full trading lifecycle:

**Research → Backtest → Execute → Analyse → Improve**

## Product direction

- Minimal luxury interface: obsidian black, charcoal, restrained crimson.
- Responsive desktop and mobile web application.
- Designed for serious traders across discretionary, systematic and prop-firm workflows.

## Current build

The first release focuses on a real, local-first trading journal and performance workspace:

- Command Center
- Trade Journal with create, edit and delete
- Performance metrics calculated from recorded trades
- Psychology and discretionary decision reviews
- Strategy and session tags
- Risk tracking
- Daily review
- Backtesting workspace clearly marked as planned until a genuine historical data and execution engine is integrated

No fabricated trading performance is shown. The workspace starts empty and calculates from the user's own records.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Deploy

Cloudflare Pages project: `edge` — https://edge-38i.pages.dev

Cloudflare Pages settings:

- Build command: `npm run build`
- Build output directory: `dist`

## Data and privacy

The initial version stores journal records in the browser's local storage on the device. It does not yet sync across devices or connect to brokers. Export your records regularly. Cloud sync, authentication and broker integrations are future milestones.

## Technology

React, TypeScript, Vite and Lucide icons.
