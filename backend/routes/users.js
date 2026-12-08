import express from 'express';
import pool from '../db.js';

const router = express.Router();

// GET /api/users -> all sample students (used by the "Signed in as" picker).
router.get('/', async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT id, name, email, major FROM users ORDER BY name');
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

export default router;
