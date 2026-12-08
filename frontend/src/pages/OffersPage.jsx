import { useState } from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from '../components/StatusBadge.jsx';
import { findById, formatDate, formatPrice } from '../utils/format.js';

function OffersPage({ users, courses, listings, offers, currentUserId, onAccept, onDecline }) {
  const [tab, setTab] = useState('received');
  const [busyOfferId, setBusyOfferId] = useState(null);
  const [actionError, setActionError] = useState('');

  // Calls onAccept or onDecline, disables that row's buttons while waiting, and shows any API error.
  async function handleAction(action, offerId) {
    setBusyOfferId(offerId);
    setActionError('');
    try {
      await action(offerId);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyOfferId(null);
    }
  }

  // Received = offers on books I'm selling. Sent = offers I made.
  const received = offers.filter((o) => findById(listings, o.listing_id).seller_id === currentUserId);
  const sent = offers.filter((o) => o.buyer_id === currentUserId);
  const rows = tab === 'received' ? received : sent;

  const countPending = (list) => list.filter((o) => o.status === 'pending').length;

  return (
    <section>
      <p className="eyebrow">Your deals</p>
      <h1>My Offers</h1>

      <div className="tabs" role="tablist" aria-label="Offers">
        <button type="button" role="tab" aria-selected={tab === 'received'} className={tab === 'received' ? 'tab tab-active' : 'tab'} onClick={() => setTab('received')}>
          Received {countPending(received) > 0 && <span className="count">{countPending(received)}</span>}
        </button>
        <button type="button" role="tab" aria-selected={tab === 'sent'} className={tab === 'sent' ? 'tab tab-active' : 'tab'} onClick={() => setTab('sent')}>
          Sent {countPending(sent) > 0 && <span className="count">{countPending(sent)}</span>}
        </button>
      </div>

      {actionError && <p className="form-error" role="alert">{actionError}</p>}

      {rows.length === 0 ? (
        <div className="empty">
          {tab === 'received' ? 'Nobody has made an offer on your books yet.' : "You haven't made any offers yet."}
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Book</th>
                <th scope="col">{tab === 'received' ? 'From' : 'Seller'}</th>
                <th scope="col" className="num">Asking</th>
                <th scope="col" className="num">Offer</th>
                <th scope="col">Date</th>
                <th scope="col">Status</th>
                {tab === 'received' && <th scope="col"><span className="sr-only">Actions</span></th>}
              </tr>
            </thead>
            <tbody>
              {rows.map((offer) => {
                const listing = findById(listings, offer.listing_id);
                const course = findById(courses, listing.course_id);
                const otherPerson = tab === 'received'
                  ? findById(users, offer.buyer_id)
                  : findById(users, listing.seller_id);

                return (
                  <tr key={offer.id}>
                    <td>
                      <span className="course-tag course-tag-sm">{course.code}</span>
                      <Link to={`/books/${listing.id}`} className="table-title">{listing.title}</Link>
                      {offer.message && <span className="table-message">&ldquo;{offer.message}&rdquo;</span>}
                    </td>
                    <td>{otherPerson.name}</td>
                    <td className="num">{formatPrice(listing.price)}</td>
                    <td className="num"><strong>{formatPrice(offer.amount)}</strong></td>
                    <td className="nowrap">{formatDate(offer.created_at)}</td>
                    <td><StatusBadge status={offer.status} /></td>
                    {tab === 'received' && (
                      <td className="actions">
                        {offer.status === 'pending' && (
                          <>
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              aria-label={`Accept ${formatPrice(offer.amount)} offer from ${otherPerson.name}`}
                              disabled={busyOfferId === offer.id}
                              onClick={() => handleAction(onAccept, offer.id)}
                            >
                              Accept
                            </button>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              aria-label={`Decline ${formatPrice(offer.amount)} offer from ${otherPerson.name}`}
                              disabled={busyOfferId === offer.id}
                              onClick={() => handleAction(onDecline, offer.id)}
                            >
                              Decline
                            </button>
                          </>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default OffersPage;
