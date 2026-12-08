// Every call the React app makes to our Express API lives in this file.
// The URLs start with /api; Vite's dev server forwards them to http://localhost:4000 (see vite.config.js).

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch {
    // fetch only throws when it can't reach the server at all.
    throw new Error('Could not reach the server. Is the backend running?');
  }

  const data = await response.json().catch(() => ({}));
  // When Express is stopped, Vite's proxy answers with an empty 5xx error instead.
  if (!response.ok && !data.error && response.status >= 500) {
    throw new Error('Could not reach the server. Is the backend running?');
  }
  if (!response.ok) {
    // Our API sends errors as { error: 'readable message' }.
    throw new Error(data.error || `Request failed (status ${response.status}).`);
  }
  return data;
}

export function getUsers() {
  return request('/users');
}

export function getCourses() {
  return request('/courses');
}

export function getListings() {
  return request('/listings');
}

export function getOffers() {
  return request('/offers');
}

export function createListing(listing) {
  return request('/listings', { method: 'POST', body: JSON.stringify(listing) });
}

export function createOffer(offer) {
  return request('/offers', { method: 'POST', body: JSON.stringify(offer) });
}

export function acceptOffer(offerId) {
  return request(`/offers/${offerId}/accept`, { method: 'PATCH' });
}

export function declineOffer(offerId) {
  return request(`/offers/${offerId}/decline`, { method: 'PATCH' });
}
