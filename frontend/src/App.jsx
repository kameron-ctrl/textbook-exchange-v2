import { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import * as sample from './data/sampleData.js';
import NavBar from './components/NavBar.jsx';
import BrowsePage from './pages/BrowsePage.jsx';
import BookDetailsPage from './pages/BookDetailsPage.jsx';
import SellPage from './pages/SellPage.jsx';
import OffersPage from './pages/OffersPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

// App holds all the data in state and passes it to the pages as props.
// Pages never change the data directly; they call the functions below.
function App() {
  const [listings, setListings] = useState(sample.listings);
  const [offers, setOffers] = useState(sample.offers);
  const [currentUserId, setCurrentUserId] = useState(1);

  function getNextId(items) {
    return Math.max(0, ...items.map((item) => item.id)) + 1;
  }

  // Returns the new listing's id so the Sell page can open it.
  function addListing(newListing) {
    const id = getNextId(listings);
    const listing = {
      ...newListing,
      id,
      seller_id: currentUserId,
      status: 'available',
      created_at: new Date().toISOString().slice(0, 10),
    };
    setListings([listing, ...listings]);
    return id;
  }

  function addOffer(listingId, amount, message) {
    const offer = {
      id: getNextId(offers),
      listing_id: listingId,
      buyer_id: currentUserId,
      amount,
      message,
      status: 'pending',
      created_at: new Date().toISOString().slice(0, 10),
    };
    setOffers([offer, ...offers]);
  }

  // Accepting one offer: that offer -> accepted, other pending offers on the
  // same book -> declined, and the book -> sold.
  function acceptOffer(offerId) {
    const accepted = offers.find((o) => o.id === offerId);
    if (!accepted || accepted.status !== 'pending') return;

    setOffers(
      offers.map((o) => {
        if (o.id === offerId) return { ...o, status: 'accepted' };
        if (o.listing_id === accepted.listing_id && o.status === 'pending') {
          return { ...o, status: 'declined' };
        }
        return o;
      }),
    );
    setListings(
      listings.map((l) => (l.id === accepted.listing_id ? { ...l, status: 'sold' } : l)),
    );
  }

  function declineOffer(offerId) {
    setOffers(
      offers.map((o) => (o.id === offerId && o.status === 'pending' ? { ...o, status: 'declined' } : o)),
    );
  }

  // Data every page needs.
  const shared = { users: sample.users, courses: sample.courses, listings, offers, currentUserId };

  return (
    <>
      <NavBar
        users={sample.users}
        currentUserId={currentUserId}
        onChangeUser={setCurrentUserId}
        listings={listings}
        offers={offers}
      />
      <main className="page">
        <Routes>
          <Route path="/" element={<BrowsePage {...shared} />} />
          <Route path="/books/:id" element={<BookDetailsPage {...shared} onMakeOffer={addOffer} />} />
          <Route path="/sell" element={<SellPage courses={sample.courses} onAddListing={addListing} />} />
          <Route
            path="/offers"
            element={<OffersPage {...shared} onAccept={acceptOffer} onDecline={declineOffer} />}
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <footer className="footer">Textbook Exchange · sample data (backend comes in Milestone 3)</footer>
    </>
  );
}

export default App;
