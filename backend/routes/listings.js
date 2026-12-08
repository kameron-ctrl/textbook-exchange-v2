import express from 'express';
import pool from '../db.js';
import { HttpError, parseId, validateListingInput } from '../validation.js';

const router = express.Router();

// Columns returned for a listing, joined with its seller and course.
const LISTING_COLUMNS = `
  l.id, l.title, l.author, l.book_condition, l.price, l.status, l.created_at,
  l.seller_id, u.name AS seller_name,
  l.course_id, c.code AS course_code, c.title AS course_title`;

const LISTING_JOINS = `
  FROM listings l
  JOIN users u ON u.id = l.seller_id
  JOIN courses c ON c.id = l.course_id`;

async function findListing(id) {
  const [rows] = await pool.query(`SELECT ${LISTING_COLUMNS} ${LISTING_JOINS} WHERE l.id = ?`, [id]);
  return rows[0];
}

// GET /api/listings            -> all listings
// GET /api/listings?courseId=1 -> only listings for course 1
router.get('/', async (req, res, next) => {
  try {
    let sql = `SELECT ${LISTING_COLUMNS} ${LISTING_JOINS}`;
    const params = [];

    if (req.query.courseId) {
      sql += ' WHERE l.course_id = ?';
      params.push(parseId(req.query.courseId, 'courseId'));
    }
    sql += ' ORDER BY l.created_at DESC, l.id DESC';

    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// GET /api/listings/:id -> one listing
router.get('/:id', async (req, res, next) => {
  try {
    const listing = await findListing(parseId(req.params.id, 'Listing id'));
    if (!listing) {
      throw new HttpError(404, 'That listing does not exist.');
    }
    res.json(listing);
  } catch (err) {
    next(err);
  }
});

// POST /api/listings -> create a listing
// Body: { sellerId, courseId, title, author, condition, price }
router.post('/', async (req, res, next) => {
  try {
    const { sellerId, courseId, title, author, condition, price } = validateListingInput(req.body);

    const [[seller]] = await pool.query('SELECT id FROM users WHERE id = ?', [sellerId]);
    if (!seller) {
      throw new HttpError(400, 'That seller does not exist.');
    }
    const [[course]] = await pool.query('SELECT id FROM courses WHERE id = ?', [courseId]);
    if (!course) {
      throw new HttpError(400, 'That course does not exist.');
    }

    // The ? placeholders are filled in by mysql2, never glued into the SQL string.
    const [result] = await pool.query(
      `INSERT INTO listings (seller_id, course_id, title, author, book_condition, price)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [sellerId, courseId, title, author, condition, price],
    );

    res.status(201).json(await findListing(result.insertId));
  } catch (err) {
    next(err);
  }
});

export default router;
