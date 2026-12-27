import { useState } from 'react';
import Login from './Login';
import Bookings from './Bookings';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));

  function logout() {
    localStorage.clear();
    setToken(null);
  }

  return (
    <main>
      <h1>Room Booking</h1>
      {token ? (
        <>
          <button onClick={logout}>Log out</button>
          <Bookings />
        </>
      ) : (
        <Login onLogin={setToken} />
      )}
    </main>
  );
}