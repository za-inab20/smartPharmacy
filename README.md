# PharmEasy

An online pharmacy for Muscat, built with the MERN stack (MongoDB, Express, React, Node.js) and Redux Toolkit.
Customers order medicines and pay a delivery fee based on how far away they are. Pharmacists, drivers and
admins each manage orders from their own dashboard.

**Live app:** https://smartpharmacy-11.onrender.com

## Features

- **Customers:** sign up, browse and search products by category, add items to the cart with a note, upload
  a prescription for prescription-only items, drop a pin on the map (or use their current location) for
  delivery, pay by cash, card on delivery or online, then track or cancel orders and reorder from their history.
- **Pharmacists:** approve or reject orders and prescriptions, prepare orders, add and edit products, and
  update stock.
- **Drivers:** see orders ready for pickup with the customer's pin on a map, and mark them out for delivery
  and delivered.
- **Admins:** view statistics and manage orders, products, categories, customers and employees.
- **Expiry checks:** expired products are hidden from the shop and cannot be ordered. Staff see warnings for
  expired products and products that expire within 30 days.

## Tech stack

| Part | Tools |
|---|---|
| Client | React (Vite), Redux Toolkit, React Router, Reactstrap, Formik, Yup, Axios, Leaflet (OpenStreetMap) |
| Server | Node.js, Express, Mongoose, bcrypt |
| Database | MongoDB Atlas |
| Testing | Vitest, React Testing Library |
| Deployment | Docker, Render |

## Project structure

```
client/src/
  components/    pages and UI components (tests are the *.test.jsx files)
  features/      Redux slices: user, product, category, cart, order
  store/         Redux store
  validations/   Yup form schemas
  data/          shared lists and helpers (category icons, time slots, formatting)
  styles/        CSS
server/
  index.js       all API routes, validation and business logic
  models/        Mongoose models
  seed.js        fills the database with sample data
  makeAdmin.js   makes an existing account an admin
  Dockerfile     builds the client and server into one image
```

## Run it locally

**1. Server** (port 3000)

```
cd server
npm install
cp .env.example .env          (Windows: copy .env.example .env)
```

Fill in `server/.env`:

| Variable | What it is |
|---|---|
| `MONGO_URL` | your MongoDB connection string |
| `PHARMACY_LAT`, `PHARMACY_LNG` | the pharmacy's location, used for the delivery fee (23.5880, 58.3830) |
| `SEED_PASSWORD` | the password for the sample accounts that `npm run seed` creates |
| `PORT` | optional, defaults to 3000 |

Then:

```
npm run seed                  (optional: adds sample data and deletes what is already there)
npm run dev
```

**2. Client** (in a second terminal)

```
cd client
npm install
npm run dev
```

Open the address Vite prints (usually http://localhost:5173).

The client sends its requests to the server URL set at the top of each file in `client/src/features/`.
To use your local server, change it to `http://localhost:3000`.

## Tests

```
cd client
npm test
```

## Docker

Build from the project root:

```
docker build -f server/Dockerfile -t pharmeasy .
docker run -p 3000:3000 --env-file server/.env pharmeasy
```

Then open http://localhost:3000. The same image is deployed on Render.

`--env-file` reads values exactly as written, so remove any quotes around values in `.env` (for example around `MONGO_URL`).

## How it works

**Order flow:** Pending → Preparing → Ready for pickup → Out for delivery → Delivered (or Cancelled)

- Customer: places orders and can cancel while Pending
- Pharmacist: approves or rejects, prepares, marks ready for the driver
- Driver: picks up and marks delivered
- Admin: can set any status

The server checks who may make each change (`allowedChanges` in `server/index.js`).

**Delivery fee** (`deliveryQuote` in `server/index.js`):

```
road distance = straight-line distance from the pharmacy (Haversine) × 1.25
delivery fee  = 0.500 OMR + 0.080 OMR × road distance     (up to 60 km)
```

**Database collections:**

- `CustomersTbl`: everyone who signs up on the website
- `EmployeesTbl`: pharmacists, drivers and admins. Only an admin can add them.
- `CategoriesTbl`: product categories. If it is empty when the server starts, the 8 starting categories are added.
- `ProductsTbl`, `OrdersTbl`

An email can only belong to one account.


## Team

- Zainab Nasser Al Kitani: backend, database, GitHub repository, tests
- Naaema Sulaiman Al Rahbi: frontend and UI design, Docker, deployment
- Fatma Mohammed Al Araimi: frontend, user experience and system flow

CSSE4103 Full Stack Web Development, UTAS Muscat.
