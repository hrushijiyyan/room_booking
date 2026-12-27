import { useState } from 'react';
import Login from './Login';
import Bookings from './Bookings';
import History from './History';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [page, setPage] = useState('book');

  function logout() {
    localStorage.clear();
    setToken(null);
    setPage('book');
  }

  if (!token) {
    return (
      <main className="auth">
        <h1>Room Booking</h1>
        <Login onLogin={setToken} />
      </main>
    );
  }

  return (
    <main>
      <header>
        <h1>Room Booking</h1>
        <nav>
          <span className="user">👤 {localStorage.getItem('name')}</span>
          <button className={page === 'book' ? 'active' : ''} onClick={() => setPage('book')}>Book</button>
          <button className={page === 'history' ? 'active' : ''} onClick={() => setPage('history')}>History</button>
          <button onClick={logout}>Log out</button>
        </nav>
      </header>
      {page === 'book' ? <Bookings /> : <History />}
    </main>
  );
}