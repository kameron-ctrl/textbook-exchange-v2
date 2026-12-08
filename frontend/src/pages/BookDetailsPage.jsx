import { Link, useParams } from 'react-router-dom';
import OfferForm from '../components/OfferForm.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { findById, formatDate, formatPrice } from '../utils/format.js';

function BookDetailsPage({ users, courses, listings, offers, currentUserId, onMakeOffer }) {
  const { id } = useParams(); // the :id part of /books/:id
  const listing = findById(listings, Number(id));

  if (!listing) {
    return (
      <div className="empty">
        <p>That book doesn&apos;t exist.</p>
        <Link to="/" className="btn btn-secondary">Back to Browse</Link>
      </div>
    );
  }

  const course = findById(courses, listing.course_id);
  const seller = findById(users, listing.seller_id);
  const isMine = listing.seller_id === currentUserId;
  const bookOffers = offers.filter((o) => o.listing_id === listing.id);
  const myOffers = bookOffers.filter((o) => o.buyer_id === currentUserId);
  const pendingCount = bookOffers.filter((o) => o.status === 'pending').length;

  return (
    <div className="details">
      <Link to="/" className="back-link">← Back to Browse</Link>

      <section className="details-main">
        <div className="card-row">
          <span className="course-tag course-tag-lg">{course.code}</span>
          <span className="muted">{course.title}</span>
          {listing.status === 'sold' && <span className="badge badge-sold">Sold</span>}
        </div>
        <h1>{listing.title}</h1>
        <p className="details-author">by {listing.author}</p>

        <dl className="facts">
          <div><dt>Asking price</dt><dd className="price">{formatPrice(listing.price)}</dd></div>
          <div><dt>Condition</dt><dd>{listing.book_condition}</dd></div>
          <div><dt>Seller</dt><dd>{seller.name}</dd></div>
          <div><dt>Listed</dt><dd>{formatDate(listing.created_at)}</dd></div>
        </dl>
      </section>

      <aside className="details-side">
        {isMine && (
          <div className="panel">
            <h2>This is your book</h2>
            <p>
              {pendingCount === 0
                ? 'No pending offers right now.'
                : `You have ${pendingCount} pending ${pendingCount === 1 ? 'offer' : 'offers'}.`}
            </p>
            <Link to="/offers" className="btn btn-secondary">Manage offers</Link>
          </div>
        )}

        {!isMine && listing.status === 'sold' && (
          <div className="panel">
            <h2>This book has been sold</h2>
            <p>Check the course filter on Browse for other copies.</p>
          </div>
        )}

        {!isMine && listing.status === 'available' && (
          // key: when the signed-in user changes, React starts a fresh, empty form.
          <OfferForm key={currentUserId} askingPrice={listing.price} onSubmit={(amount, message) => onMakeOffer(listing.id, amount, message)} />
        )}

        {!isMine && myOffers.length > 0 && (
          <div className="panel">
            <h2>Your offers on this book</h2>
            <ul className="mini-list">
              {myOffers.map((o) => (
                <li key={o.id}>
                  <span className="price-sm">{formatPrice(o.amount)}</span>
                  <StatusBadge status={o.status} />
                </li>
              ))}
            </ul>
          </div>
        )}
      </aside>
    </div>
  );
}

export default BookDetailsPage;
