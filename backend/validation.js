// Checks request input before it reaches the database.
// Every check either returns a clean value or throws an HttpError,
// which the error handler in server.js turns into { error: '...' }.

export const CONDITIONS = ['New', 'Like New', 'Good', 'Fair', 'Poor'];
const MAX_PRICE = 1000;
const MAX_MESSAGE = 300;

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// "7" -> 7.  "abc", "0", "-2", "1.5" -> 400.
export function parseId(value, label = 'id') {
  const id = Number(value);
  if (value === undefined || value === null || value === '' || !Number.isInteger(id) || id < 1) {
    throw new HttpError(400, `${label} must be a positive whole number.`);
  }
  return id;
}

function requireText(value, label, maxLength) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new HttpError(400, `${label} is required.`);
  }
  const text = value.trim();
  if (text.length > maxLength) {
    throw new HttpError(400, `${label} must be ${maxLength} characters or fewer.`);
  }
  return text;
}

// Accepts 25, 25.5 or "25.50". Must have at most 2 decimal places.
function parseMoney(value, label, { allowZero }) {
  const amount = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
  if (typeof amount !== 'number' || !Number.isFinite(amount)) {
    throw new HttpError(400, `${label} must be a number.`);
  }
  if (allowZero ? amount < 0 : amount <= 0) {
    throw new HttpError(400, allowZero ? `${label} cannot be negative.` : `${label} must be more than $0.`);
  }
  if (amount > MAX_PRICE) {
    throw new HttpError(400, `${label} must be $${MAX_PRICE} or less.`);
  }
  if (Math.abs(amount * 100 - Math.round(amount * 100)) > 1e-6) {
    throw new HttpError(400, `${label} can have at most 2 decimal places.`);
  }
  return amount;
}

export function validateListingInput(body = {}) {
  if (!CONDITIONS.includes(body.condition)) {
    throw new HttpError(400, `condition must be one of: ${CONDITIONS.join(', ')}.`);
  }
  return {
    sellerId: parseId(body.sellerId, 'sellerId'),
    courseId: parseId(body.courseId, 'courseId'),
    title: requireText(body.title, 'title', 200),
    author: requireText(body.author, 'author', 150),
    condition: body.condition,
    price: parseMoney(body.price, 'price', { allowZero: true }),
  };
}

export function validateOfferInput(body = {}) {
  const message = body.message === undefined || body.message === null ? '' : body.message;
  if (typeof message !== 'string') {
    throw new HttpError(400, 'message must be text.');
  }
  if (message.trim().length > MAX_MESSAGE) {
    throw new HttpError(400, `message must be ${MAX_MESSAGE} characters or fewer.`);
  }
  return {
    listingId: parseId(body.listingId, 'listingId'),
    buyerId: parseId(body.buyerId, 'buyerId'),
    amount: parseMoney(body.amount, 'amount', { allowZero: false }),
    message: message.trim() || null,
  };
}
