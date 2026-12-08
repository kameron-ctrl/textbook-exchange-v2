// Small helpers used by several pages.

export function formatPrice(amount) {
  return '$' + Number(amount).toFixed(2);
}

export function formatDate(dateString) {
  return new Date(dateString + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function findById(list, id) {
  return list.find((item) => item.id === id);
}
