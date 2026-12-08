import { Link } from 'react-router-dom';

function NotFoundPage() {
  return (
    <div className="empty">
      <h1>Page not found</h1>
      <Link to="/" className="btn btn-secondary">Back to Browse</Link>
    </div>
  );
}

export default NotFoundPage;
