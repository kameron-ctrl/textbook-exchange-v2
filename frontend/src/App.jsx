import { useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import * as api from './api.js';
import NavBar from './components/NavBar.jsx';
import BrowsePage from './pages/BrowsePage.jsx';
import BookDetailsPage from './pages/BookDetailsPage.jsx';
import SellPage from './pages/SellPage.jsx';
import OffersPage from './pages/OffersPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

// App loads all the data from the API, keeps it in state, and passes it to the pages as props.
// Pages never change the data directly; they call the functions below, which call the API.
function App() {
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [listings, setListings] = useState([]);
  const [offers, setOffers] = useState([]);
  const [currentUserId, setCurrentUserId] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  // Runs once when the app starts: fetch everything at the same time.
  useEffect(() => {
    Promise.all([api.getUsers(), api.getCourses(), api.getListings(), api.getOffers()])
      .then(([usersData, coursesData, listingsData, offersData]) => {
        setUsers(usersData);
        setCourses(coursesData);
        setListings(listingsData);
        setOffers(offersData);
      })
      .catch((err) => setLoadError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // After any change, fetch listings and offers again so the screen matches MySQL.
  async function refreshData() {
    const [listingsData, offersData] = await Promise.all([api.getListings(), api.getOffers()]);
    setListings(listingsData);
    setOffers(offersData);
  }

  // Runs one API change, then refreshes, even when the change fails (e.g. "This book has
  // already been sold"), so the page never shows out-of-date data. Errors still reach the page.
  async function changeThenRefresh(change) {
    try {
      return await change();
    } finally {
      await refreshData();
    }
  }

  // Returns the new listing's id so the Sell page can open it.
  async function addListing(newListing) {
    const created = await changeThenRefresh(() => api.createListing({
      sellerId: currentUserId,
      courseId: newListing.course_id,
      title: newListing.title,
      author: newListing.author,
      condition: newListing.book_condition,
      price: newListing.price,
    }));
    return created.id;
  }

  async function addOffer(listingId, amount, message) {
    await changeThenRefresh(() => api.createOffer({ listingId, buyerId: currentUserId, amount, message }));
  }

  // The backend does the real work in one transaction: accept this offer,
  // decline the other pending offers on the book, and mark the book sold.
  async function acceptOffer(offerId) {
    await changeThenRefresh(() => api.acceptOffer(offerId));
  }

  async function declineOffer(offerId) {
    await changeThenRefresh(() => api.declineOffer(offerId));
  }

  if (loading) {
    return <p className="status-message" role="status">Loading books…</p>;
  }

  if (loadError) {
    return (
      <div className="status-message status-error" role="alert">
        <h1>Couldn&apos;t load Textbook Exchange</h1>
        <p>{loadError}</p>
        <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>Try again</button>
      </div>
    );
  }

  // Data every page needs.
  const shared = { users, courses, listings, offers, currentUserId };

  return (
    <>
      <NavBar
        users={users}
        currentUserId={currentUserId}
        onChangeUser={setCurrentUserId}
        listings={listings}
        offers={offers}
      />
      <main className="page">
        <Routes>
          <Route path="/" element={<BrowsePage {...shared} />} />
          <Route path="/books/:id" element={<BookDetailsPage {...shared} onMakeOffer={addOffer} />} />
          <Route path="/sell" element={<SellPage courses={courses} onAddListing={addListing} />} />
          <Route
            path="/offers"
            element={<OffersPage {...shared} onAccept={acceptOffer} onDecline={declineOffer} />}
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <footer className="footer">Textbook Exchange · React + Express + MySQL</footer>
    </>
  );
}

export default App;
