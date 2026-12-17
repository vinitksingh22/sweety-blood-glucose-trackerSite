# Sweety – Blood Glucose Tracker

Sweety lets a person with diabetes record up to four blood glucose readings a day and review daily, month-to-date, and previous-month reports.

## Tech stack

- React (Vite) frontend
- Node.js + Express API
- PostgreSQL
- JWT authentication
- bcrypt password hashing

## Features

- Register and log in. Passwords are stored as bcrypt hashes.
- Each user only sees their own readings.
- Add, edit, and delete readings for four slots: Morning (fasting), After breakfast, After lunch, After dinner.
- Validation messages for a missing value, a value outside 40–600, a duplicate slot, a fifth reading on the same day, and a future date.
- Reports show the highest, lowest, and average (1 decimal place) and how many readings were included.
- The daily report lists each reading with its slot. Empty periods show a short empty state.
- Optional: paginated `GET /readings?page=1&limit=20`, a month-to-date line chart, and Docker Compose for PostgreSQL plus the app.

## Assumptions

- "Today" is the server's local calendar date. Set `DB_TIMEZONE` (for example `Asia/Kolkata`) so PostgreSQL `CURRENT_DATE` uses the same zone. The database still rejects a future `reading_date` if the zone does not match.
- The previous-month report is the full calendar month before the selected date. For 15 Oct 2026 that is 1 Sep 2026 – 30 Sep 2026. For 15 Jan 2026 it is 1 Dec 2025 – 31 Dec 2025.
- Month-to-date runs from the 1st of the selected month through the selected date.
- Slot values stored in the database are `Morning`, `After breakfast`, `After lunch`, and `After dinner`. The UI labels Morning as "Morning (fasting)".
- `GET /readings` returns every reading for the signed-in user. Pass `page` or `limit` to paginate (limit is capped at 100). The dashboard uses the full list so its average stays correct.
- A reading belongs to one user. There is no doctor role in this version.

## Project structure

```text
server/     Express API, SQL schema, and unit tests
frontend/   React app
docker-compose.yml
```

## Setup

### 1. Database

Create the database, then apply the schema:

```bash
psql -U postgres -c "CREATE DATABASE sweety_db;"
psql -U postgres -d sweety_db -f server/scripts/schema.sql
```

Or start PostgreSQL with Docker (this also starts the API and the frontend):

```bash
docker compose up
```

The Compose database user and password are both `postgres`. The API is at http://localhost:5000 and the site is at http://localhost:5173.

### 2. API

```bash
cd server
npm install
copy .env.example .env
```

Edit `server/.env` with your PostgreSQL password and a long `JWT_SECRET`.

```bash
npm run dev
```

The API runs at http://localhost:5000.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

The site runs at http://localhost:5173.

## Tests

API rules and report date ranges:

```bash
cd server
npm test
```

Reading-form validation messages:

```bash
cd frontend
npm test
```

## API

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | No | Create an account |
| POST | `/api/auth/login` | No | Log in and receive a JWT |
| GET | `/api/readings` | Yes | List the signed-in user's readings |
| POST | `/api/readings` | Yes | Add a reading |
| PUT | `/api/readings/:id` | Yes | Update a reading |
| DELETE | `/api/readings/:id` | Yes | Delete a reading |
| GET | `/api/reports?date=YYYY-MM-DD` | Yes | Daily, month-to-date, and previous-month stats |

Send the token as `Authorization: Bearer <token>`.


## Screenshots

### Registration Page
![Registration Page](./ScreenShots/Registration.png)

### Login Page
![Login Page](./ScreenShots/Login.png)

### Dashboard
![Dashboard](./ScreenShots/Dashboard.png)

### Readings Page
![Readings Page](./ScreenShots/Readings.png)

### Reports Page
![Reports Page](./ScreenShots/Reports.png)
