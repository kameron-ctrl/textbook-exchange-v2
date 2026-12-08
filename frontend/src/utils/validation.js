// Form validation. Each function returns an object of error messages,
// e.g. { title: 'Title is required.' }. An empty object means the form is valid.

const MAX_PRICE = 1000;

export function validateListing(form) {
  const errors = {};

  if (!form.courseId) {
    errors.courseId = 'Choose the course this book is for.';
  }
  if (form.title.trim() === '') {
    errors.title = 'Title is required.';
  } else if (form.title.trim().length > 200) {
    errors.title = 'Title must be 200 characters or fewer.';
  }
  if (form.author.trim() === '') {
    errors.author = 'Author is required.';
  }
  if (!form.condition) {
    errors.condition = 'Pick a condition.';
  }

  const price = Number(form.price);
  if (form.price === '' || Number.isNaN(price)) {
    errors.price = 'Enter a price.';
  } else if (price < 0) {
    errors.price = 'Price cannot be negative.';
  } else if (price > MAX_PRICE) {
    errors.price = `Price must be $${MAX_PRICE} or less.`;
  }

  return errors;
}

export function validateOffer(form) {
  const errors = {};

  const amount = Number(form.amount);
  if (form.amount === '' || Number.isNaN(amount)) {
    errors.amount = 'Enter an offer amount.';
  } else if (amount <= 0) {
    errors.amount = 'Offer must be more than $0.';
  } else if (amount > MAX_PRICE) {
    errors.amount = `Offer must be $${MAX_PRICE} or less.`;
  }
  if (form.message.length > 300) {
    errors.message = 'Message must be 300 characters or fewer.';
  }

  return errors;
}
