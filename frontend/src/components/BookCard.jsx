import { Link } from 'react-router-dom';
import { formatPrice } from '../utils/format.js';

function BookCard({ listing, course, seller, isMine }) {
  const sold = listing.status === 'sold';

  return (
    <article className={sold ? 'card card-sold' : 'card'}>
      <Link to={`/books/${listing.id}`} className="card-link">
        <div className="card-row">
          <span className="course-tag">{course.code}</span>
          {sold && <span className="badge badge-sold">Sold</span>}
        </div>
        <h3 className="card-title">{listing.title}</h3>
        <p className="card-author">{listing.author}</p>
        <div className="card-row card-bottom">
          <span className="price">{formatPrice(listing.price)}</span>
          <span className="condition">{listing.book_condition}</span>
        </div>
        <p className="card-seller">{isMine ? 'Your listing' : `Sold by ${seller.name}`}</p>
      </Link>
    </article>
  );
}

export default BookCard;
