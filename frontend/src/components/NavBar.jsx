import { Link, NavLink } from 'react-router-dom';

function NavBar({ users, currentUserId, onChangeUser, listings, offers }) {
  // Count pending offers on books the current user is selling (shown as a badge).
  const myListingIds = listings.filter((l) => l.seller_id === currentUserId).map((l) => l.id);
  const pendingCount = offers.filter(
    (o) => myListingIds.includes(o.listing_id) && o.status === 'pending',
  ).length;

  return (
    <header className="header">
      <Link to="/" className="logo">
        <span className="logo-mark" aria-hidden="true">TE</span>
        Textbook Exchange
      </Link>

      <nav aria-label="Main" className="nav">
        <NavLink to="/" end>Browse</NavLink>
        <NavLink to="/sell">Sell a Book</NavLink>
        <NavLink to="/offers">
          My Offers
          {pendingCount > 0 && <span className="count">{pendingCount}</span>}
        </NavLink>
      </nav>

      <label className="user-picker">
        <span>Signed in as</span>
        <select value={currentUserId} onChange={(e) => onChangeUser(Number(e.target.value))}>
          {users.map((user) => (
            <option key={user.id} value={user.id}>{user.name}</option>
          ))}
        </select>
      </label>
    </header>
  );
}

export default NavBar;
