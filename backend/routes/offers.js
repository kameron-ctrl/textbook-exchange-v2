import express from 'express';
import pool from '../db.js';
import { HttpError, parseId, validateOfferInput } from '../validation.js';

const router = express.Router();

// Columns returned for an offer, joined with its listing, course, buyer and seller.
const OFFER_SELECT = `
  SELECT o.id, o.amount, o.message, o.status, o.created_at,
         o.listing_id, l.title AS listing_title, l.price AS asking_price, l.status AS listing_status,
         c.code AS course_code,
         o.buyer_id, b.name AS buyer_name,
         l.seller_id, s.name AS seller_name
  FROM offers o
  JOIN listings l ON l.id = o.listing_id
  JOIN courses c  ON c.id = l.course_id
  JOIN users b    ON b.id = o.buyer_id
  JOIN users s    ON s.id = l.seller_id`;

async function getOffer(id) {
  const [rows] = await pool.query(`${OFFER_SELECT} WHERE o.id = ?`, [id]);
  return rows[0];
}

// GET /api/offers?buyerId=2   -> offers user 2 has sent
// GET /api/offers?sellerId=1  -> offers on books user 1 is selling
router.get('/', async (req, res, next) => {
  try {
    let sql = OFFER_SELECT;
    const params = [];

    if (req.query.buyerId) {
      sql += ' WHERE o.buyer_id = ?';
      params.push(parseId(req.query.buyerId, 'buyerId'));
    } else if (req.query.sellerId) {
      sql += ' WHERE l.seller_id = ?';
      params.push(parseId(req.query.sellerId, 'sellerId'));
    }
    sql += ' ORDER BY o.created_at DESC, o.id DESC';

    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// POST /api/offers -> make an offer
// Body: { listingId, buyerId, amount, message }
router.post('/', async (req, res, next) => {
  try {
    const { listingId, buyerId, amount, message } = validateOfferInput(req.body);

    const [[listing]] = await pool.query('SELECT seller_id, status FROM listings WHERE id = ?', [listingId]);
    if (!listing) {
      throw new HttpError(404, 'That listing does not exist.');
    }
    const [[buyer]] = await pool.query('SELECT id FROM users WHERE id = ?', [buyerId]);
    if (!buyer) {
      throw new HttpError(400, 'That buyer does not exist.');
    }
    if (listing.seller_id === buyerId) {
      throw new HttpError(400, 'You cannot make an offer on your own book.');
    }
    if (listing.status === 'sold') {
      throw new HttpError(409, 'This book has already been sold.');
    }

    const [result] = await pool.query(
      'INSERT INTO offers (listing_id, buyer_id, amount, message) VALUES (?, ?, ?, ?)',
      [listingId, buyerId, amount, message],
    );
    res.status(201).json(await getOffer(result.insertId));
  } catch (err) {
    next(err);
  }
});

// Loads an offer and its listing inside a transaction. FOR UPDATE locks both rows,
// so a second request on the same book waits until this one commits.
async function lockPendingOffer(connection, offerId) {
  const [[offer]] = await connection.query(
    `SELECT o.id, o.status, o.listing_id, l.status AS listing_status
     FROM offers o JOIN listings l ON l.id = o.listing_id
     WHERE o.id = ? FOR UPDATE`,
    [offerId],
  );
  if (!offer) {
    throw new HttpError(404, 'That offer does not exist.');
  }
  if (offer.status !== 'pending') {
    throw new HttpError(409, `This offer was already ${offer.status}.`);
  }
  return offer;
}

// PATCH /api/offers/:id/accept
// Three changes that must all happen together, so they run in one transaction:
//   1. this offer -> accepted
//   2. every other pending offer on the same book -> declined
//   3. the book -> sold
router.patch('/:id/accept', async (req, res, next) => {
  let connection;
  try {
    const offerId = parseId(req.params.id, 'Offer id');
    connection = await pool.getConnection();
    await connection.beginTransaction();

    const offer = await lockPendingOffer(connection, offerId);
    if (offer.listing_status === 'sold') {
      throw new HttpError(409, 'This book has already been sold.');
    }

    await connection.query("UPDATE offers SET status = 'accepted' WHERE id = ?", [offerId]);
    await connection.query(
      "UPDATE offers SET status = 'declined' WHERE listing_id = ? AND id <> ? AND status = 'pending'",
      [offer.listing_id, offerId],
    );
    await connection.query("UPDATE listings SET status = 'sold' WHERE id = ?", [offer.listing_id]);

    await connection.commit();
    res.json(await getOffer(offerId));
  } catch (err) {
    if (connection) {
      await connection.rollback(); // undo any of the three changes that already ran
    }
    next(err);
  } finally {
    if (connection) {
      connection.release(); // give the connection back to the pool
    }
  }
});

// PATCH /api/offers/:id/decline
router.patch('/:id/decline', async (req, res, next) => {
  let connection;
  try {
    const offerId = parseId(req.params.id, 'Offer id');
    connection = await pool.getConnection();
    await connection.beginTransaction();

    await lockPendingOffer(connection, offerId);
    await connection.query("UPDATE offers SET status = 'declined' WHERE id = ?", [offerId]);

    await connection.commit();
    res.json(await getOffer(offerId));
  } catch (err) {
    if (connection) {
      await connection.rollback();
    }
    next(err);
  } finally {
    if (connection) {
      connection.release();
    }
  }
});

export default router;
