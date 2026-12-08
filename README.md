# SwiftParcel Courier Booking & Tracking System

A full-stack courier booking and parcel tracking application built with React, Vite, Express, and MongoDB (Mongoose).

## MongoDB Setup

1. Start a local MongoDB instance (`mongodb://localhost:27017/swiftparcel`) or create a MongoDB Atlas cluster.
2. Copy `backend/.env.example` to `backend/.env` and set `MONGO_URI`, `JWT_SECRET`, and `PORT`.
3. Seed the `Hub` collection with 3 initial hubs (2 operational, 1 non-operational) and starter `admin` / `agent` accounts:
   ```powershell
   cd backend
   node seed.js
   ```
   Collections created in MongoDB: `Customer`, `Hub`, and `Parcel`.
   Seeded staff logins (for testing `/admin` and `/agent` without manual DB edits):
   - Admin: `admin@swiftparcel.com` / `Admin@123` (or `SEED_ADMIN_PASSWORD`)
   - Agent: `agent@swiftparcel.com` / `Agent@123` (or `SEED_AGENT_PASSWORD`)

## Run Steps

### 1. Backend
```powershell
cd backend
npm install
copy .env.example .env   # then update MONGO_URI and JWT_SECRET
node seed.js
npm start
```
The API listens at `http://localhost:5000/api/v1`.

### 2. Frontend
```powershell
cd frontend
npm install
copy .env.example .env   # VITE_API_URL=http://localhost:5000/api/v1
npm run dev
```

## Richardson Maturity Model — Level 2 Justification

This API implements **Richardson Level 2**:
1. Endpoints are organized around plural resource URIs (`/api/v1/hubs`, `/api/v1/parcels`, `/api/v1/parcels/:id/cancel`) rather than a single RPC endpoint.
2. Operations use standard HTTP methods (`GET`, `POST`, `PATCH`) and meaningful HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`), without Level 3 HATEOAS hypermedia links.

## Frontend Bundle-Size Comparison (`npm run build`)

| Build Stage | Main JS Bundle (kB) | `AgentPanel` Chunk (kB) | Main Gzip Size (kB) |
| --- | --- | --- | --- |
| Before (static `AgentPanel` import) | | | |
| After (`React.lazy` + `Suspense`) | | | |

## Hub Cache Performance (`GET /api/v1/hubs`)

| Request # | `X-Cache` Header | Response Time (ms) |
| --- | --- | --- |
| 1 | MISS | |
| 2 | MISS | |
| 3 | MISS | |
| **Average (MISS)** | — | |
| 4 | HIT | |
| 5 | HIT | |
| 6 | HIT | |
| **Average (HIT)** | — | |

**Interpretation:** Cached `HIT` responses averaged ____ ms compared to ____ ms for `MISS` responses because reading `hubs:all` from in-memory `node-cache` avoids querying MongoDB.

## Scaling Analysis

- **Shared Cache:** Each Node instance maintains an isolated in-memory `node-cache`, so `cache.del('hubs:all')` on one server leaves stale hub lists on peer instances; use a centralized Redis cache so invalidations apply cluster-wide.
- **Durable Events:** In-process `EventEmitter` notifications (`parcel-booked`) live only in process memory and are lost if the server crashes during the 2s SMS job; move background jobs to a persistent message queue such as BullMQ or RabbitMQ.
- **Stateless API Design:** Authentication uses signed stateless JWTs with no server-side session storage, allowing horizontal scaling behind a load balancer once cache and event workers are externalized.
- **Database Tier:** MongoDB stores shared application state across instances, with the `{ customerId: 1, createdAt: -1 }` compound index keeping customer parcel lookups fast as volume grows.
