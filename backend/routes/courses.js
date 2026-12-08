import express from 'express';
import pool from '../db.js';

const router = express.Router();

// GET /api/courses -> every course, with how many books are still available for it.
router.get('/', async (req, res, next) => {
  try {
    const [rows] = await pool.query(`
      SELECT c.id, c.code, c.title, COUNT(l.id) AS available_books
      FROM courses c
      LEFT JOIN listings l ON l.course_id = c.id AND l.status = 'available'
      GROUP BY c.id
      ORDER BY c.code`);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

export default router;
