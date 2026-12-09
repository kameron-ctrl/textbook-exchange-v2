// Small helpers used by several pages.

export function formatPrice(amount) {
  return '$' + Number(amount).toFixed(2);
}

// The API sends dates like "2026-12-08T18:43:52.000Z".
export function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function findById(list, id) {
  return list.find((item) => item.id === id);
}
