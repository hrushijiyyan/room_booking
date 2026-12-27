import { useEffect, useState } from 'react';
import { api } from './api';

export default function History() {
  const [list, setList] = useState([]);
  const [message, setMessage] = useState('Loading...');

  useEffect(() => {
    api('/bookings/history')
      .then((data) => {
        setList(data);
        setMessage(data.length ? '' : 'No past bookings yet.');
      })
      .catch((err) => setMessage(err.message));
  }, []);

  return (
    <>
      <h2>Booking history</h2>
      <p>{message}</p>
      <ul>
        {list.map((b) => (
          <li key={b._id}>
            <strong>{b.room?.name}</strong>
            <span>{new Date(b.startTime).toLocaleString()}</span>
          </li>
        ))}
      </ul>
    </>
  );
}