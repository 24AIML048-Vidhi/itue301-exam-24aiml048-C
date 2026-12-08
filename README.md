# MediSlot — Clinic Appointment Booking System

React + Vite frontend and Express + MongoDB REST API for the Set B final practical.

## Project structure

- `src/` — React pages, reusable components, AuthContext and API client.
- `server/` — Express API, Mongoose models, middleware, event emitter and reminder listener.
- `server/seed.js` — inserts three doctors (including one unavailable) and a doctor login.

## Requirements

- Node.js 18+ and MongoDB Community/Atlas.
- Two terminals are used: one for the API and one for Vite.

## 1. Configure and start the backend

```bash
cd server
npm install
```

Copy `server/.env.example` to `server/.env`, then set your MongoDB connection string and a private JWT secret:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/medislot
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
```

Seed the doctor data and doctor account:

```bash
npm run seed
npm run dev
```

The API listens on `http://localhost:5000`. Health check: `GET http://localhost:5000/health`.

**Seeded doctor login:** `doctor@medislot.com` / `Doctor@123`

The seed script creates:
- Dr. Rahul Sharma — Cardiologist — ₹800 — available
- Dr. Priya Patel — Dermatologist — ₹600 — available
- Dr. Amit Shah — Neurologist — ₹1,000 — unavailable

## 2. Start the React frontend

In a second terminal, from the project root:

```bash
npm install
npm run dev
```

Open `http://localhost:5173`. The frontend API URL is configured in the root `.env` as `VITE_API_URL=http://localhost:5000`.

The login page now asks the user to choose **Patient**, **Doctor**, or **Admin** before signing in. The selected role is checked against the role stored on the account by the backend; selecting a different role returns HTTP 403 and does not issue a token. Patient registration is available from the same page and always creates a `patient`; doctor and admin accounts are provisioned by the clinic and cannot self-register.

## 3. Implemented frontend requirements

- Role-selecting login for Patient, Doctor and Admin, patient registration, Book Appointment, My Appointments, and lazy-loaded Doctor/Admin workspaces.
- React Router protected routes; Doctor Panel requires the `doctor` role.
- Global AuthContext stores `{ user, token, role }` and exposes `login()` / `logout()`.
- Reusable `AppointmentCard` displays appointment number, doctor, date (`DD/MM/YYYY`), slot, visit type, status badge and fee. VIDEO tag is shown only for video visits; Cancel is shown only for booked visits.
- Booking form uses controlled inputs and derives the payable fee during render. Video fee is 80% of the doctor's fee, rounded to the nearest rupee.
- My Appointments fetches the logged-in patient's records, shows loading/error states, combines status and visit-type filters locally, and updates the cancelled appointment in state without refetching.
- `DoctorPanel` is loaded using `React.lazy` and `Suspense`; its route is role-restricted.
- API calls use `fetch` and the JWT Bearer token.

## 4. Implemented backend requirements

All API routes are under `/api/v1/`.

| Method | Endpoint | Access |
|---|---|---|
| POST | `/auth/register` | Public; creates patient only |
| POST | `/auth/login` | Public; JWT expires in 1 hour |
| GET | `/doctors` | Public; 60-second node-cache |
| PATCH | `/doctors/:id` | Doctor |
| POST | `/appointments` | Patient |
| GET | `/appointments/my` | Patient |
| GET | `/appointments/doctor` | Doctor |
| PATCH | `/appointments/:id/cancel` | Authenticated owner only |
| PATCH | `/appointments/:id/status` | Doctor |

Middleware: global `requestLogger`, `authGuard`, `authorize(...roles)`, and `validateAppointment`. Unknown routes and the final error handler return structured JSON without stack traces. Passwords are bcrypt-hashed and never returned.

Mongoose collections/models: `User`, `Doctor`, `Appointment`, all with timestamps and schema validation. Appointment indexes include `{ doctorId: 1, date: 1, timeSlot: 1 }` and `{ patientId: 1, date: -1 }`. A unique partial index on active appointment statuses additionally protects against two API instances inserting the same active doctor/date/slot concurrently. Cancelled appointments are excluded, so the slot can be booked again.

Booking validation checks the doctor, availability, date, allowed slot and visit type. The server calculates the fee and ignores client-supplied fee. Cancellation is allowed only for `booked`; doctor status updates must move exactly one step forward.

### Richardson Maturity Model

The API reaches **Level 2 (HTTP verbs and resource-based URLs)**: resources are exposed through REST-style URLs and standard HTTP methods/status codes. It does not implement hypermedia controls (HATEOAS), so it does not reach Level 3.

## 5. Caching and asynchronous reminder

`GET /api/v1/doctors` uses `node-cache` with a 60-second TTL and returns `X-Cache: MISS` or `HIT`. Updating doctor availability invalidates `doctors:all`.

After a successful appointment save, the API emits `appointment-booked`. The shared EventEmitter listener simulates an SMS reminder asynchronously for 2 seconds. The HTTP response does not await the reminder. Check the server console for `[REMINDER] start` and `[REMINDER] done`; the requestLogger finish line should appear before `[REMINDER] done`.

### Postman response-time evidence — fill with your own measured values

Do not copy invented timings. Run `GET http://localhost:5000/api/v1/doctors` once to warm the cache, then record three MISS measurements (clear/restart cache before each MISS) and three HIT measurements.

| Request | Run 1 (ms) | Run 2 (ms) | Run 3 (ms) | Average (ms) |
|---|---:|---:|---:|---:|
| MISS | ____ | ____ | ____ | ____ |
| HIT | ____ | ____ | ____ | ____ |

Interpretation: compare the two averages; a cache HIT should avoid the MongoDB read and normally return faster. Actual values depend on the local machine and database.

## 6. Lazy-loading build evidence — fill with your measured build output

Run `npm run build` and inspect `dist/assets`. Vite emits the doctor panel as a separate JavaScript chunk because it is imported using `React.lazy`.

| Build | Main JS bundle size |
|---|---:|
| Before lazy loading | ____ KB |
| After lazy loading | ____ KB |

For the practical submission, capture:
1. Terminal output from `npm run build` showing the separate DoctorPanel chunk.
2. Browser DevTools → Network → Slow 3G, with the `/doctor` route unopened (chunk not requested), then open `/doctor` and capture the chunk request.
3. Postman screenshots for successful login, invalid login, doctor listing with MISS/HIT headers, successful booking, duplicate-slot 409, cancellation and invalid status transition.
4. Server console showing the POST request logger line before `[REMINDER] done`.

## 7. Postman quick test

Use `Content-Type: application/json`. Login first and copy the returned JWT into `Authorization: Bearer <token>`.

Register patient:
```http
POST /api/v1/auth/register
{"name":"Test Patient","email":"patient@example.com","password":"Patient@123","phone":"9876543210"}
```

Login:
```http
POST /api/v1/auth/login
{"email":"patient@example.com","password":"Patient@123"}
```

List doctors:
```http
GET /api/v1/doctors
```

Book (replace `doctorId` with an available doctor's MongoDB `_id` from the doctors response):
```http
POST /api/v1/appointments
{"doctorId":"DOCTOR_OBJECT_ID","date":"2027-01-15","timeSlot":"09:00","visitType":"video"}
```

My appointments:
```http
GET /api/v1/appointments/my
```

Cancel:
```http
PATCH /api/v1/appointments/APPOINTMENT_OBJECT_ID/cancel
```

Doctor status update:
```http
PATCH /api/v1/appointments/APPOINTMENT_OBJECT_ID/status
{"status":"checked-in"}
```

## 8. Scaling analysis

With three backend instances, `node-cache` is local to each process, so instances can serve stale/inconsistent doctor data; replace it with shared Redis and publish invalidations. The in-process EventEmitter only reaches listeners in the instance that handled the request; use a shared queue/broker such as BullMQ/Redis or RabbitMQ. A read-then-write slot check can race across instances; enforce a database-level unique active-slot constraint/transaction (the project includes a unique partial index) and handle duplicate-key conflicts. Stateless API instances should keep shared state in external services rather than process memory.

## Notes

- Create a doctor user by running the seed script; the public registration endpoint intentionally cannot assign privileged roles.
- `PATCH /api/v1/doctors/:id` toggles availability by default; optionally send `{ "isAvailable": false }`.
- Keep `server/.env` private and never commit real secrets.

## Role-based accounts and Admin View (updated)

MediSlot now has three role-based workspaces. The sign-in page presents three selectable role cards; the selected role is validated server-side against the account record before a JWT is issued:

- **Patient:** self-registers, books appointments, filters appointment history and cancels eligible bookings.
- **Doctor:** signs in using a seeded doctor account, views the appointment work queue and advances visit status.
- **Admin:** signs in using a seeded administrator account and opens `/admin` to see clinic statistics, recent appointment activity, doctor availability/fees and recently registered accounts. The dashboard API is protected by both `authGuard` and `authorize('admin')`.

### Demo accounts

Run `cd server && npm run seed` after configuring `server/.env`.

| Role | Email | Password |
|---|---|---|
| Doctor | `doctor@medislot.com` | `Doctor@123` |
| Admin | `admin@medislot.com` | `Admin@123` |

Patients create their own accounts from the login screen. The public registration endpoint always assigns `patient`; clients cannot self-assign doctor or admin privileges. For a real deployment, change the demo passwords immediately and provision staff accounts securely.

### Backend environment

Create `server/.env` (not the Vite root `.env`) with:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/medislot
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
```

The new admin endpoint is `GET /api/v1/admin/dashboard` and requires an admin JWT.

## Account creation and role selection

The authentication screen includes a role selector on both Sign In and Create Account. During account creation, users can select Patient, Doctor, or Admin. Patient accounts can self-register. Doctor and Admin selections display an authorization message and cannot be self-registered; these accounts must be provisioned by the clinic administrator. This is intentional: the API's `/api/v1/auth/register` endpoint always assigns the `patient` role and ignores any client-supplied role, preventing privilege escalation. During sign-in, the selected role must match the role stored on the account.


### Role-based account registration

The Create Account screen supports Patient, Doctor and Admin roles. Patient registration is open. Doctor and Admin registration requires the matching server-side authorization code configured as `DOCTOR_REGISTRATION_CODE` and `ADMIN_REGISTRATION_CODE` in `server/.env`. Change these demo values before deployment and share them only with authorized staff. Doctor registration also creates a Doctor directory profile using the submitted specialization and consultation fee.
