
# PharmEasy

Pharmacy web app for Muscat (MERN). Built in the same structure as the Post IT app:

- `server/index.js` holds every route. Models are in `server/models/`.
- `client/src/features/` has the Redux slices (`...Thunk` with axios), `client/src/validations/` the Yup schemas,
  `client/src/components/` the pages, and `client/src/styles/pharmEasyStyles.css` the styles.

## Run it

**1. Server** (port 3000)

```
cd server
npm install
copy .env.example .env        (Mac/Linux: cp .env.example .env)
```

Put your MongoDB connection string in `.env` as `MONGO_URL`, and a password for the seeded accounts as
`SEED_PASSWORD`, then:

```
npm run seed                  (adds starting data, deletes what is already there)
npm run dev
```

**2. Client** (in a second terminal)

```
cd client
npm install
npm run dev
```

Open the address Vite prints (usually http://localhost:5173).

## Order flow

Pending → Preparing → Ready for pickup → Out for delivery → Delivered (or Cancelled)

- Customer: places orders, cancels while Pending
- Pharmacist: approves or rejects prescriptions, prepares, marks ready for driver
- Driver: picks up, marks delivered
- Admin: can set any status

The server checks who is allowed to make each change (`allowedChanges` in `server/index.js`).

## Delivery fee

Worked out on the server (`deliveryQuote` in `server/index.js`):

```
road distance = straight-line distance (Haversine) × 1.25
delivery fee  = 0.500 OMR + 0.080 OMR × road distance
```

The pharmacy's location is `PHARMACY_LAT` / `PHARMACY_LNG` in `server/.env`.

## Database collections

- `CustomersTbl`: customers (anyone who signs up on the website). No role field.
- `EmployeesTbl`: pharmacists, drivers and admins (`role` field). Only an admin can add them.
- `CategoriesTbl`: product categories (name, description, position, prescription-only, shown in shop).
  The admin manages them in the dashboard's Categories tab. To add the 8 starting categories to an existing
  database without reseeding, run `node addCategories.js` in `server/`.
- `ProductsTbl`, `OrdersTbl`

An email can only belong to one account across both collections. To move old data from `UsersTbl`, run
`node migrateUsers.js` in `server/`, then `node migrateUsers.js --drop` once it says OK.

## Map

`client/src/components/LocationPicker.jsx` (Leaflet + OpenStreetMap). At checkout the customer taps the map
or uses their current location to drop a pin. The pin's `lat` / `lng` is sent to the server, which works out
the delivery fee. Customers can save a pin in Settings (`defaultLocation`).

## Not done yet

- Prescription upload saves the file name only, not the file
- Online card payment is a form only; nothing is charged or sent
