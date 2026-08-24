# QuickBite Task 3 Backend

## Install and run

```bash
cd server
npm install
copy .env.example .env
npm run dev
```

Make sure MongoDB is running locally. You can also change `MONGO_URI` in `.env`.

Seed restaurants:

```bash
node seed.js
```

## Endpoints

- POST `/api/v1/auth/login` - public login; returns demo Bearer token and customer
- GET `/api/v1/restaurants` - public restaurant list
- POST `/api/v1/orders` - protected; create order
- GET `/api/v1/orders` - protected; logged-in customer's orders
- PATCH `/api/v1/orders/:id/status` - protected; update status

Protected requests require:

```text
Authorization: Bearer quickbite-demo-token
x-customer-id: <customer MongoDB _id>
```

## Middleware

- `requestLogger` is global and logs `[METHOD] PATH [TIMESTAMP]`.
- `authGuard` protects all order routes.
- `errorHandler` is the final middleware and returns structured JSON.

## Status codes

- 200: successful GET/PATCH/login
- 201: successful order creation
- 400: validation/bad request
- 401: missing or invalid authentication
- 500: unhandled server error
