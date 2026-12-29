# WasteWise Client

The Next.js frontend for **WasteWise**, a smart waste collection and recycling platform. It brings public information, customer requests, operator workflows and administration into one responsive interface.

| | |
|---|---|
| Live website | [wastewise-opal-three.vercel.app](https://wastewise-opal-three.vercel.app/) |
| Backend API | [wastewise-server.vercel.app](https://wastewise-server.vercel.app/) |
| API health | [GET /api/health](https://wastewise-server.vercel.app/api/health) |
## Demo credentials
admin@wastewise.test
customer@wastewise.test
operator@wastewise.test
Password : 12345678
passsword is same for all

## Features

- Public homepage, About, Services and dynamic waste categories.
- Registration, login and session-aware navigation with Better Auth.
- Customer dashboard with pickup requests, request details, payment history and profile.
- Operator dashboard for assigned pickups, scheduling, collection and recycling records.
- Admin dashboard for categories, service areas, operators, recycling centers and requests.
- Stripe Checkout navigation, notifications, image uploads and a customer waste-assistant chat.
- Responsive layouts, WasteWise branding and a persistent light/dark theme toggle.

## Technology

Next.js App Router · React · JavaScript · Tailwind CSS · shadcn/ui · Better Auth · Lucide icons

## Run locally

Use Node.js 22 or later and npm. The Express API runs as a separate application; see the [server guide](../server/README.md).

```bash
cd client
npm ci
```

Copy `.env.example` to `.env.local` and supply the values for your local services. The example includes the frontend and backend development origins.

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Start the backend separately at `http://localhost:5000` to load live categories and dashboard data.

## Configuration

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_API_URL` | Express API origin, such as `http://localhost:5000` |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | Frontend origin used by the existing auth client |
| `BETTER_AUTH_URL` | Frontend application origin |
| `BETTER_AUTH_SECRET`, `MONGODB_URI` | Server-side configuration for the existing Better Auth integration |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Optional Google sign-in configuration |

Use your own values in the local environment file. Only variables prefixed with `NEXT_PUBLIC_` are intended for browser use. Do not commit local environment files.

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Start the development server |
| `npm run lint` | Run ESLint |
| `npm run build` | Build the production application |
| `npm start` | Serve the production build |

## Project structure

```text
src/
  app/          App Router pages, layouts and route handlers
  components/   Shared UI, dashboard, upload and chatbot components
  lib/          Shared application utilities and API client
public/         Logo and other static assets
```

## Deployment

Deploy `client/` as a Next.js project on Vercel. Set the environment values for the deployed frontend and backend origins in the project settings, then rebuild. Public Next.js environment values are included in the build, so redeploy after changing them.

The live deployment is [WasteWise](https://wastewise-opal-three.vercel.app/).
