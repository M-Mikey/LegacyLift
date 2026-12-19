# LegacyLift

LegacyLift is a migration tool that converts legacy ASP.NET Web Forms (`.aspx`) pages into React components. This repository contains the React frontend: upload ASPX files, track conversion jobs and their statistics, and download the generated React code.

## Tech stack

- React 18 + TypeScript
- Vite
- Tailwind CSS
- React Router
- TanStack Query (server state)
- Zustand (client state)
- Monaco Editor (installed for in-browser code viewing)

## Getting started

Prerequisites: Node.js 18+ and the LegacyLift backend API running (default `http://localhost:5000`).

```bash
npm install
cp .env.example .env   # then set VITE_API_URL to your backend URL
npm run dev
```

The dev server runs at http://localhost:5173 and proxies `/api` requests to `http://localhost:5000`.

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check with `tsc` and build for production |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint on `.ts`/`.tsx` files |
| `npm run format` | Format `src/` with Prettier |

## Project structure

```
src/
  hooks/      # custom hooks (e.g. job status polling)
  pages/      # Upload, Jobs list, Job detail
  services/   # API client
  types/      # shared TypeScript types
```

## License

MIT
