-- Textbook Exchange database
-- 4 related tables: users, courses, listings, offers

CREATE DATABASE IF NOT EXISTS textbook_exchange_v2;
USE textbook_exchange_v2;

-- Drop in reverse order so foreign keys don't block the drop.
DROP TABLE IF EXISTS offers;
DROP TABLE IF EXISTS listings;
DROP TABLE IF EXISTS courses;
DROP TABLE IF EXISTS users;

-- Students who buy and sell books.
CREATE TABLE users (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(100) NOT NULL,
  email      VARCHAR(255) NOT NULL UNIQUE,
  major      VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Classes that books are listed under, e.g. "COP 3530".
CREATE TABLE courses (
  id    INT AUTO_INCREMENT PRIMARY KEY,
  code  VARCHAR(20)  NOT NULL UNIQUE,
  title VARCHAR(150) NOT NULL
);

-- A used book for sale.
CREATE TABLE listings (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  seller_id      INT NOT NULL,
  course_id      INT NOT NULL,
  title          VARCHAR(200) NOT NULL,
  author         VARCHAR(150) NOT NULL,
  book_condition ENUM('New', 'Like New', 'Good', 'Fair', 'Poor') NOT NULL,
  price          DECIMAL(7, 2) NOT NULL,
  status         ENUM('available', 'sold') NOT NULL DEFAULT 'available',
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  -- seller_id must be a real user. If the user is deleted, their listings go too.
  CONSTRAINT fk_listings_seller FOREIGN KEY (seller_id) REFERENCES users (id) ON DELETE CASCADE,
  -- course_id must be a real course. A course can't be deleted while books are listed under it.
  CONSTRAINT fk_listings_course FOREIGN KEY (course_id) REFERENCES courses (id) ON DELETE RESTRICT,
  CONSTRAINT chk_listings_price CHECK (price >= 0)
);

-- A buyer's offer on a listing.
CREATE TABLE offers (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  listing_id INT NOT NULL,
  buyer_id   INT NOT NULL,
  amount     DECIMAL(7, 2) NOT NULL,
  message    VARCHAR(300),
  status     ENUM('pending', 'accepted', 'declined') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  -- listing_id must be a real listing. If the listing is deleted, its offers go too.
  CONSTRAINT fk_offers_listing FOREIGN KEY (listing_id) REFERENCES listings (id) ON DELETE CASCADE,
  -- buyer_id must be a real user. If the user is deleted, their offers go too.
  CONSTRAINT fk_offers_buyer FOREIGN KEY (buyer_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT chk_offers_amount CHECK (amount > 0)
);
