import { useState } from 'react';
import BookCard from '../components/BookCard.jsx';
import { findById } from '../utils/format.js';

function BrowsePage({ users, courses, listings, currentUserId }) {
  const [courseFilter, setCourseFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [showSold, setShowSold] = useState(false);

  // Work out which books to show based on the filters.
  const searchText = search.trim().toLowerCase();
  const visibleBooks = listings.filter((listing) => {
    if (!showSold && listing.status === 'sold') return false;
    if (courseFilter !== 'all' && listing.course_id !== courseFilter) return false;
    if (searchText !== '') {
      const matches =
        listing.title.toLowerCase().includes(searchText) ||
        listing.author.toLowerCase().includes(searchText);
      if (!matches) return false;
    }
    return true;
  });

  function countAvailable(courseId) {
    return listings.filter((l) => l.course_id === courseId && l.status === 'available').length;
  }

  return (
    <>
      <section className="hero">
        <p className="eyebrow">Used textbooks · student prices</p>
        <h1>Find the books your classes need, for less.</h1>
        <p className="lede">Browse by course, make an offer, and meet up on campus. The seller picks which offer to accept.</p>
      </section>

      <section className="filters" aria-label="Filter books">
        <div className="chips" role="group" aria-label="Filter by course">
          <button
            type="button"
            className={courseFilter === 'all' ? 'chip chip-active' : 'chip'}
            aria-pressed={courseFilter === 'all'}
            onClick={() => setCourseFilter('all')}
          >
            All courses
          </button>
          {courses.map((course) => (
            <button
              key={course.id}
              type="button"
              className={courseFilter === course.id ? 'chip chip-active' : 'chip'}
              aria-pressed={courseFilter === course.id}
              onClick={() => setCourseFilter(course.id)}
            >
              {course.code}
              <span className="sr-only"> {course.title}, books available:</span>
              <span className="chip-count"> {countAvailable(course.id)}</span>
            </button>
          ))}
        </div>

        <div className="filter-row">
          <label className="search">
            <span className="sr-only">Search by title or author</span>
            <input
              type="search"
              placeholder="Search by title or author"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
          <label className="checkbox">
            <input type="checkbox" checked={showSold} onChange={(e) => setShowSold(e.target.checked)} />
            Show sold books
          </label>
        </div>
      </section>

      <p className="result-count">
        {visibleBooks.length} {visibleBooks.length === 1 ? 'book' : 'books'}
      </p>

      {visibleBooks.length === 0 ? (
        <div className="empty">No books match your filters. Try another course or search.</div>
      ) : (
        <div className="grid">
          {visibleBooks.map((listing) => (
            <BookCard
              key={listing.id}
              listing={listing}
              course={findById(courses, listing.course_id)}
              seller={findById(users, listing.seller_id)}
              isMine={listing.seller_id === currentUserId}
            />
          ))}
        </div>
      )}
    </>
  );
}

export default BrowsePage;
