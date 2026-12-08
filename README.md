# MediSlot Clinic Appointment Booking System

## Local setup

Use Node.js 24 and MongoDB 6.0 or newer. The appointment model uses a partial unique index to reserve a doctor's slot while its appointment is active.

### Backend

From `backend/`, install dependencies with `npm ci` and copy `.env.example` to `.env`. Set `MONGO_URI` to your development database, choose a long random `JWT_SECRET`, and set the seed doctor email and password. Start MongoDB before running these commands.

```sh
npm run seed
npm run dev
```

The seed creates three doctor profiles and a login for Dr. Asha Shah. Running it again preserves existing availability and credentials. The API defaults to port 5000.

### Frontend

From `frontend/`, run `npm ci`, copy `.env.example` to `.env`, and run `npm run dev`. Open the local URL printed by Vite. Use `npm run build` to generate the production bundle.

## Production build measurements

| Doctor Panel loading | Main JavaScript (bytes) | Separate panel (bytes) |
|---|---:|---:|
| Static import | 269,709 | — |
| React.lazy | 270,731 | 310 |

The lazy build defers the panel until its route renders. For this small panel, the loading machinery increases the main bundle by 1,022 bytes.

## Richardson Maturity Model

The API reaches Level 2 by exposing doctor and appointment resources through GET, POST and PATCH.
HTTP status codes distinguish outcomes such as creation (201), forbidden access (403) and scheduling conflicts (409).

## Running three instances

Each process has its own doctor cache, so a change can leave stale data on the other two. Use shared Redis caching with coordinated invalidation.
An in-process reminder can disappear on restart. Store an outbox entry with the booking and deliver it through a durable queue with an idempotent worker.
A read-before-insert clash check can race across instances. The shared MongoDB partial unique index enforces one active appointment per slot.
Keeping sessions in signed tokens and durable state in shared services lets any API instance handle the next request.
