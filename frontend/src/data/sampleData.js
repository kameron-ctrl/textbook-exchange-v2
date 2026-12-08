// All the sample data for the frontend lives here.
// The field names match the MySQL tables we planned (users, courses, listings, offers),
// so in Milestone 4 we can swap this file for real API calls.

export const users = [
  { id: 1, name: 'Alex Rivera', major: 'Computer Science' },
  { id: 2, name: 'Jamie Chen', major: 'Mathematics' },
  { id: 3, name: 'Sam Okafor', major: 'Biology' },
  { id: 4, name: 'Taylor Brooks', major: 'Information Technology' },
];

export const courses = [
  { id: 1, code: 'COP 3530', title: 'Data Structures' },
  { id: 2, code: 'MAD 3105', title: 'Discrete Mathematics II' },
  { id: 3, code: 'CDA 3101', title: 'Computer Organization' },
  { id: 4, code: 'BSC 2010', title: 'Biology I' },
  { id: 5, code: 'MAC 2311', title: 'Calculus I' },
];

export const listings = [
  { id: 1, seller_id: 1, course_id: 1, title: 'Data Structures and Algorithm Analysis in Java', author: 'Mark Allen Weiss', book_condition: 'Good', price: 45, status: 'available', created_at: '2026-12-01' },
  { id: 2, seller_id: 2, course_id: 2, title: 'Discrete Mathematics and Its Applications', author: 'Kenneth Rosen', book_condition: 'Like New', price: 70, status: 'available', created_at: '2026-12-02' },
  { id: 3, seller_id: 1, course_id: 3, title: 'Computer Organization and Design RISC-V', author: 'Patterson & Hennessy', book_condition: 'Fair', price: 38.5, status: 'available', created_at: '2026-12-03' },
  { id: 4, seller_id: 3, course_id: 4, title: 'Campbell Biology', author: 'Urry et al.', book_condition: 'Good', price: 85, status: 'available', created_at: '2026-12-04' },
  { id: 5, seller_id: 4, course_id: 5, title: 'Calculus: Early Transcendentals', author: 'James Stewart', book_condition: 'Poor', price: 20, status: 'available', created_at: '2026-12-05' },
  { id: 6, seller_id: 2, course_id: 1, title: 'Introduction to Algorithms', author: 'Cormen et al.', book_condition: 'New', price: 65, status: 'available', created_at: '2026-12-06' },
];

export const offers = [
  { id: 1, listing_id: 1, buyer_id: 2, amount: 35, message: 'Could you do $35? I can meet at the library.', status: 'pending', created_at: '2026-12-04' },
  { id: 2, listing_id: 1, buyer_id: 4, amount: 40, message: 'Need it before the midterm!', status: 'pending', created_at: '2026-12-05' },
  { id: 3, listing_id: 2, buyer_id: 1, amount: 60, message: '', status: 'pending', created_at: '2026-12-05' },
  { id: 4, listing_id: 4, buyer_id: 1, amount: 70, message: 'Is the access code included?', status: 'declined', created_at: '2026-12-06' },
  { id: 5, listing_id: 5, buyer_id: 3, amount: 20, message: 'Full price, can pick up today.', status: 'pending', created_at: '2026-12-07' },
];

export const CONDITIONS = ['New', 'Like New', 'Good', 'Fair', 'Poor'];
