# LogiSight

LogiSight is a logistics management platform for the Kenyan market. It provides role-based interfaces for senders, drivers, pickup agents, and admins, covering the full parcel lifecycle from booking to delivery with real-time status tracking.

See [ARCHITECTURE.md](ARCHITECTURE.md) for how this frontend fits together with the [logisights-be](https://github.com/LogiSights/logisights-be) API.

## Stack

- [Next.js](https://nextjs.org) (App Router) with TypeScript
- [Tailwind CSS](https://tailwindcss.com) with a token-driven theme (light/dark)
- [shadcn/ui](https://ui.shadcn.com) on top of Radix primitives
- [lucide-react](https://lucide.dev) for icons
- [Recharts](https://recharts.org) for analytics charts
- [Framer Motion](https://motion.dev) for interface and scroll animation
- [React Hook Form](https://react-hook-form.com) + [Zod](https://zod.dev) for form validation
- [Sonner](https://sonner.emilkowal.ski) for toasts

## Getting started

Start [logisights-be](https://github.com/LogiSights/logisights-be) first, then:

```bash
npm install
cp .env.example .env.local
npm run dev
```

`API_BASE_URL` in `.env.local` says where the API runs. With the API in dev mode, the quick login buttons on the login page sign in as its seeded users. They are not part of production builds.

Open [http://localhost:3000](http://localhost:3000) to view the app.

## Project structure

```
src/
  app/            route segments (marketing, auth, dashboard)
  components/
    ui/           design system primitives
    shared/       navbar, sidebar, data table, stat card, etc.
    look/         the new look: colours, fonts, satellite route map, form field
    landing/      landing page sections
    tracking/     public tracking page
    dashboard/    role-specific dashboard widgets
  lib/
    api/          browser API client
    auth/         auth context, form schemas, role/route mapping
    admin/        chart data helpers
    sender/       booking, payment and tracking logic
    map/          city positions and roads for the route map
    server/       session cookie and API proxy helpers
    utils.ts
  types/          shared domain models
  hooks/          theme, media query, reduced-motion hooks
```

## Roles

| Role   | Route      |
|--------|------------|
| Sender | `/sender`  |
| Driver | `/driver`  |
| Pickup | `/pickup`  |
| Admin  | `/admin`   |

Anyone can follow a parcel at `/track`, without an account.

New drivers and pickup agents cannot sign in until an admin approves them on the Users page.

Dashboard routes are gated by role, with the mapping defined in `src/lib/auth/roles.ts`.

## Scripts

```bash
npm run dev            # start the dev server
npm run build           # production build
npm run lint             # lint the project
npm run test              # run the test suite once
npm run test:watch         # run tests in watch mode
npm run test:coverage       # run tests with the coverage gate
```

## Testing

Unit tests (Vitest + React Testing Library) live alongside the code they cover in `src/lib/**/*.test.ts(x)`. The coverage gate targets `src/lib/**` (the schemas, auth context, API client, and tracking/pricing logic), not presentational components or routes, since that is where the business rules live. Current gate: 90% statements/lines/functions, 85% branches.

## CI

GitHub Actions (`.github/workflows/ci.yml`) runs lint, the test suite with the coverage gate, and a production build on every push and pull request against `main`.
