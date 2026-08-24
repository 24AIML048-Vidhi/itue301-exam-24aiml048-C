# QuickBite - Tasks 1 to 5

Cumulative QuickBite Food Ordering System implementation.

## Frontend

- React + Vite
- React Router
- Home, Restaurants, Order and lazy Admin routes
- Protected Order route
- AuthContext with `{ customer, token }`
- Reusable RestaurantCard
- RestaurantsPage consumes `GET /api/v1/restaurants` using `fetch` + `useEffect`
- RestaurantsPage maintains `restaurants`, `loading`, `error`, and local `search` state
- Search filters already-fetched restaurants by name or cuisine without another API request

## Backend

- Express REST API
- Global requestLogger
- Bearer-token authGuard
- Global error handler
- MongoDB + Mongoose
- Customer, Restaurant and Order schemas
- Order status enum with default `pending`
- Order references Customer and Restaurant
- POST `/api/v1/orders` validates and saves to MongoDB, returning 201
- GET `/api/v1/orders` populates:
  - customerId: name email
  - restaurantId: name cuisine
- Validation errors return structured JSON with HTTP 400

## Run frontend

From the project root:

```bash
npm install
npm run dev
```

## Run backend

```bash
cd server
npm install
```

Copy `.env.example` to `.env` and set your MongoDB connection string:

```env
MONGO_URI=mongodb://127.0.0.1:27017/quickbite
PORT=5000
DEMO_TOKEN=quickbite-demo-token
```

Then run:

```bash
npm run dev
```

## Seed restaurants

From `server/`:

```bash
node seed.js
```

## Task 4 API consumption

RestaurantsPage requests:

```text
GET http://localhost:5000/api/v1/restaurants
```

The restaurant cards are rendered entirely from the API response. No restaurant data is hardcoded in the React page.

## Task 5 validation example

A request such as this returns HTTP 400:

```json
{
  "restaurantId": "validRestaurantId",
  "items": [],
  "totalAmount": -10,
  "status": "wrong-status"
}
```

The API returns a structured validation error rather than the raw Mongoose error stack.
