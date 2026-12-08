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
| Static import | 269,725 | — |
| React.lazy | 270,747 | 310 |

The lazy build defers the panel until its route renders. For this small panel, the loading machinery increases the main bundle by 1,022 bytes.

## Measuring the doctor cache

Import `report/cache-timings.postman_collection.json` into Postman. Set `doctorEmail` and `doctorPassword` locally to the seeded account and run the whole collection against a dedicated development instance. Each pair starts by saving the doctor's current availability to invalidate the cache. The collection checks each X-Cache header and prints three samples and the mean for each group in the Postman Console.

| GET /doctors (ms) | Run 1 | Run 2 | Run 3 | Mean |
|---|---:|---:|---:|---:|
| MISS | 10 | 5 | 5 | 6.67 |
| HIT | 2 | 2 | 6 | 3.33 |

On the local development API, cached reads averaged about half the response time of reads from MongoDB across three pairs measured with Newman, Postman's collection runner.

## Verification evidence

The [booking workflow collection](report/booking-flow.postman_collection.json) and [cache collection](report/cache-timings.postman_collection.json) together exercise all eight endpoints against a freshly seeded development database. Run the booking collection once per fresh database because the completed visit retains its slot. Supply the same three collection variables used for cache testing. The [recorded HTTP results](report/api-verification.txt) include a successful booking, a slot conflict, cancellation followed by rebooking, and an invalid identifier.

The [API log](report/api-console.txt) shows a video booking returning 201 in 28.8 ms before its reminder finished about two seconds later. The [appointments screenshot](report/screenshots/my-appointments.png) shows the patient view. The [production build output](report/verification-build.txt) and [throttled browser request trace](report/slow-3g-network.json) show the separate Doctor Panel chunk and its first request on the doctor route.

The [build screenshot](report/screenshots/build-output.png) shows Vite emitting the separate chunk. Compare the Network panel [before doctor sign-in](report/screenshots/network-before-doctor.png) and [after the panel opens](report/screenshots/network-doctor.png). Chrome labels its slow mobile preset “3G” in this version.

## Richardson Maturity Model

The API reaches Level 2 by exposing doctor and appointment resources through GET, POST and PATCH.
HTTP status codes distinguish outcomes such as creation (201), forbidden access (403) and scheduling conflicts (409).

## Running three instances

Each process has its own doctor cache, so a change can leave stale data on the other two. Use shared Redis caching with coordinated invalidation.
An in-process reminder can disappear on restart. Store an outbox entry with the booking and deliver it through a durable queue with an idempotent worker.
A read-before-insert clash check can race across instances. The shared MongoDB partial unique index enforces one active appointment per slot.
Keeping sessions in signed tokens and durable state in shared services lets any API instance handle the next request.
