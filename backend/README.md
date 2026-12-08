# Textbook Exchange — API

Node + Express + MySQL backend for Textbook Exchange.

## Run it

1. Start MySQL 8 (on this Mac: `~/mysql-8.4/bin/mysqld --defaults-file=$HOME/mysql-8.4/my.cnf`).
2. Copy `.env.example` to `.env` and fill in `DB_USER` and `DB_PASSWORD`.
   On Mac/Linux, also set `DB_SOCKET=/tmp/mysql.sock`.
3. `npm install`
4. `npm run db:setup` creates the tables and loads the sample data. Running it again resets everything.
5. `npm start` starts the API on http://localhost:4000. Check it with http://localhost:4000/api/health.
6. `npm run smoke` (with the server running) checks every endpoint. It changes data, so run `npm run db:setup` afterwards.

## Endpoints

| Method | Path | What it does |
|---|---|---|
| GET | `/api/health` | Server and database status |
| GET | `/api/courses` | Courses with a count of available books |
| GET | `/api/users` | Sample students |
| GET | `/api/listings?courseId=` | All listings, or one course's listings |
| GET | `/api/listings/:id` | One listing |
| POST | `/api/listings` | `{ sellerId, courseId, title, author, condition, price }` |
| GET | `/api/offers?buyerId=` / `?sellerId=` | Offers a user sent / received |
| POST | `/api/offers` | `{ listingId, buyerId, amount, message }` |
| PATCH | `/api/offers/:id/accept` | Accept, decline the other pending offers, mark the book sold |
| PATCH | `/api/offers/:id/decline` | Decline one offer |

Errors come back as `{ "error": "..." }` with status 400 (bad input), 404 (not found) or 409 (already sold, or the offer is no longer pending).
