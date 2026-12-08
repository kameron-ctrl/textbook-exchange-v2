import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import pool from './db.js';
import { HttpError } from './validation.js';
import coursesRouter from './routes/courses.js';
import usersRouter from './routes/users.js';
import listingsRouter from './routes/listings.js';
import offersRouter from './routes/offers.js';

const app = express();
const PORT = process.env.PORT || 4000;

// Only the React app may call this API from a browser. Read JSON bodies up to 10 kB.
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '10kb' }));

// Reports whether the server can reach MySQL.
app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ server: 'ok', database: 'connected' });
  } catch (err) {
    res.status(503).json({ server: 'ok', database: 'disconnected', error: err.code || err.message });
  }
});

app.use('/api/courses', coursesRouter);
app.use('/api/users', usersRouter);
app.use('/api/listings', listingsRouter);
app.use('/api/offers', offersRouter);

// Any /api URL that no route matched.
app.use('/api', (req, res) => {
  res.status(404).json({ error: `No API route for ${req.method} ${req.originalUrl}.` });
});

// Any error passed to next(err) ends up here.
app.use((err, req, res, next) => {
  // Errors we threw on purpose (bad input, not found, conflict) carry their own status.
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message });
  }
  // express.json() could not read the request body.
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'The request body is not valid JSON.' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'The request body is too large.' });
  }
  // A foreign key pointed at a row that does not exist (backup for the checks in the routes).
  if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(400).json({ error: 'A user, course or listing in the request does not exist.' });
  }
  // Anything else is a real bug: log the details, but do not send them to the browser.
  console.error(err);
  return res.status(500).json({ error: 'Something went wrong on the server.' });
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
