// Calls every API endpoint and checks the status code that comes back.
// Run on fresh seed data:  npm run db:setup  then  npm start  then  npm run smoke
// It changes data (creates a listing, accepts and declines offers), so run db:setup again afterwards.

const BASE = process.env.API_URL || 'http://localhost:4000/api';

async function call(method, path, body) {
  const options = { method, headers: { 'Content-Type': 'application/json' } };
  if (body !== undefined) {
    options.body = typeof body === 'string' ? body : JSON.stringify(body);
  }
  const res = await fetch(BASE + path, options);
  return { status: res.status, data: await res.json() };
}

const goodListing = { sellerId: 3, courseId: 2, title: 'Book of Proof', author: 'Richard Hammack', condition: 'Good', price: 18 };

// [description, method, path, body, expected status, optional extra check]
const checks = [
  ['health check', 'GET', '/health', undefined, 200, (d) => d.database === 'connected'],
  ['list courses', 'GET', '/courses', undefined, 200, (d) => d.length === 5],
  ['list users', 'GET', '/users', undefined, 200, (d) => d.length === 5],
  ['list all listings', 'GET', '/listings', undefined, 200, (d) => d.length === 7],
  ['filter listings by course', 'GET', '/listings?courseId=1', undefined, 200, (d) => d.every((l) => l.course_id === 1)],
  ['one listing', 'GET', '/listings/2', undefined, 200, (d) => d.id === 2],
  ['create listing', 'POST', '/listings', goodListing, 201, (d) => d.id === 8 && d.status === 'available'],
  ['offers sent by a buyer', 'GET', '/offers?buyerId=2', undefined, 200, (d) => d.every((o) => o.buyer_id === 2)],
  ['offers received by a seller', 'GET', '/offers?sellerId=1', undefined, 200, (d) => d.every((o) => o.seller_id === 1)],
  ['make offer', 'POST', '/offers', { listingId: 8, buyerId: 1, amount: 15, message: 'Can meet Friday' }, 201, (d) => d.status === 'pending'],
  ['second offer on same book', 'POST', '/offers', { listingId: 8, buyerId: 4, amount: 16 }, 201],
  ['accept offer', 'PATCH', '/offers/7/accept', undefined, 200, (d) => d.status === 'accepted' && d.listing_status === 'sold'],
  ['other offer auto-declined', 'GET', '/offers?buyerId=4', undefined, 200, (d) => d.find((o) => o.id === 8).status === 'declined'],
  ['decline offer', 'PATCH', '/offers/5/decline', undefined, 200, (d) => d.status === 'declined'],

  // 400: bad input
  ['listing id not a number', 'GET', '/listings/abc', undefined, 400],
  ['courseId filter not a number', 'GET', '/listings?courseId=1 OR 1=1', undefined, 400],
  ['listing missing title', 'POST', '/listings', { ...goodListing, title: '  ' }, 400],
  ['listing bad condition', 'POST', '/listings', { ...goodListing, condition: 'Mint' }, 400],
  ['listing negative price', 'POST', '/listings', { ...goodListing, price: -5 }, 400],
  ['listing price too high', 'POST', '/listings', { ...goodListing, price: 5000 }, 400],
  ['listing seller does not exist', 'POST', '/listings', { ...goodListing, sellerId: 99 }, 400],
  ['listing course does not exist', 'POST', '/listings', { ...goodListing, courseId: 99 }, 400],
  ['offer amount zero', 'POST', '/offers', { listingId: 2, buyerId: 1, amount: 0 }, 400],
  ['offer amount is text', 'POST', '/offers', { listingId: 2, buyerId: 1, amount: 'lots' }, 400],
  ['offer message too long', 'POST', '/offers', { listingId: 2, buyerId: 1, amount: 50, message: 'x'.repeat(301) }, 400],
  ['seller offers on own book', 'POST', '/offers', { listingId: 1, buyerId: 1, amount: 30 }, 400],
  ['body is not JSON', 'POST', '/offers', '{ not json', 400],

  // 404: missing
  ['listing does not exist', 'GET', '/listings/999', undefined, 404],
  ['offer on missing listing', 'POST', '/offers', { listingId: 999, buyerId: 1, amount: 10 }, 404],
  ['accept missing offer', 'PATCH', '/offers/999/accept', undefined, 404],
  ['unknown route', 'GET', '/nope', undefined, 404],

  // 409: conflicts
  ['offer on sold book', 'POST', '/offers', { listingId: 8, buyerId: 2, amount: 20 }, 409],
  ['accept offer twice', 'PATCH', '/offers/7/accept', undefined, 409],
  ['accept a declined offer', 'PATCH', '/offers/8/accept', undefined, 409],
  ['decline an accepted offer', 'PATCH', '/offers/7/decline', undefined, 409],
];

let failures = 0;
for (const [label, method, path, body, expected, extraCheck] of checks) {
  const { status, data } = await call(method, path, body);
  let passed = status === expected;
  if (passed && extraCheck) {
    try {
      passed = extraCheck(data);
    } catch {
      passed = false; // the data wasn't shaped the way the check expected
    }
  }
  if (!passed) failures += 1;
  const note = status >= 400 ? `  "${data.error}"` : '';
  console.log(`${passed ? 'PASS' : 'FAIL'}  ${String(status).padEnd(3)} ${method.padEnd(5)} ${path.padEnd(22)} ${label}${note}`);
}

console.log(`\n${checks.length - failures}/${checks.length} checks passed`);
process.exitCode = failures ? 1 : 0;
