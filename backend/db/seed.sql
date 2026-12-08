-- Sample data for demos. Run after schema.sql.
USE textbook_exchange_v2;

INSERT INTO users (name, email, major) VALUES
  ('Kameron Benjamin', 'kameron.b@student.edu', 'Computer Science'),
  ('Omotala Alalade',  'omotala.a@student.edu', 'Mathematics'),
  ('Michael Parrish',  'michael.p@student.edu', 'Biology'),
  ('Philip Ackermann', 'philip.a@student.edu',  'Information Technology'),
  ('Johnny Rattler',   'johnny.r@student.edu',  'Computer Engineering');

INSERT INTO courses (code, title) VALUES
  ('COP 3530', 'Data Structures'),
  ('MAD 3105', 'Discrete Mathematics II'),
  ('CDA 3101', 'Computer Organization'),
  ('BSC 2010', 'Biology I'),
  ('MAC 2311', 'Calculus I');

INSERT INTO listings (seller_id, course_id, title, author, book_condition, price) VALUES
  (1, 1, 'Data Structures and Algorithm Analysis in Java', 'Mark Allen Weiss',     'Good',     45.00),
  (2, 2, 'Discrete Mathematics and Its Applications',      'Kenneth Rosen',        'Like New', 70.00),
  (1, 3, 'Computer Organization and Design RISC-V',        'Patterson & Hennessy', 'Fair',     38.50),
  (3, 4, 'Campbell Biology',                               'Urry et al.',          'Good',     85.00),
  (4, 5, 'Calculus: Early Transcendentals',                'James Stewart',        'Poor',     20.00),
  (2, 1, 'Introduction to Algorithms',                     'Cormen et al.',        'New',      65.00),
  (5, 3, 'Digital Design and Computer Architecture',       'Harris & Harris',      'Good',     42.00);

INSERT INTO offers (listing_id, buyer_id, amount, message, status) VALUES
  (1, 2, 35.00, 'Could you do $35? I can meet at the library.', 'pending'),
  (1, 4, 40.00, 'Need it before the midterm!',                   'pending'),
  (2, 1, 60.00, NULL,                                            'pending'),
  (4, 1, 70.00, 'Is the access code included?',                  'declined'),
  (5, 3, 20.00, 'Full price, can pick up today.',                'pending'),
  (3, 5, 32.00, 'Is the reference card still inside?',           'pending');
