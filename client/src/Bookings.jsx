import { useEffect, useState } from 'react';
import { api } from './api';

const today = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD
const time = (d) => new Date(d).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export default function Bookings() {
  const [rooms, setRooms] = useState([]);
  const [roomId, setRoomId] = useState('');
  const [people, setPeople] = useState(1);
  const [date, setDate] = useState(today);
  const [slots, setSlots] = useState([]);
  const [mine, setMine] = useState([]);
  const [message, setMessage] = useState('');
  const [version, setVersion] = useState(0); // change it to reload data

  useEffect(() => {
    api('/rooms')
      .then((list) => {
        setRooms(list);
        setRoomId(list[0]?._id || '');
      })
      .catch((err) => setMessage(err.message));
  }, []);

  useEffect(() => {
    if (!roomId || !date) return;
    let outdated = false;
    const from = new Date(`${date}T00:00:00`).toISOString();
    Promise.all([api(`/rooms/${roomId}/availability?from=${from}`), api('/bookings/mine')])
      .then(([s, m]) => {
        if (outdated) return;
        setSlots(s);
        setMine(m);
      })
      .catch((err) => setMessage(err.message));
    return () => { outdated = true; };
  }, [roomId, date, version]);

  async function act(request, success) {
    try {
      await request();
      setMessage(success);
    } catch (err) {
      setMessage(err.message);
    }
    setVersion((v) => v + 1);
  }

  const fitting = rooms.filter((r) => r.capacity >= people);
  const upcoming = slots.filter((s) => new Date(s.startTime) > Date.now());

  function changePeople(value) {
    setPeople(value);
    setRoomId(rooms.find((r) => r.capacity >= value)?._id || '');
    setSlots([]);
    setMessage('');
    setVersion((v) => v + 1);
  }

  return (
    <>
      <p>
        <select value={people} onChange={(e) => changePeople(Number(e.target.value))}>
          <option value={1}>Any size</option>
          <option value={5}>5+ people</option>
          <option value={10}>10+ people</option>
          <option value={20}>20+ people</option>
        </select>
        <select value={roomId} onChange={(e) => setRoomId(e.target.value)}>
          {fitting.map((r) => <option key={r._id} value={r._id}>{r.name} ({r.capacity} seats)</option>)}
        </select>
        <input type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} />
      </p>
      <p>{message}</p>
      <div className="slots">
        {upcoming.map((s) => (
          <button key={s.startTime} disabled={!s.available}
            onClick={() => act(() => api('/bookings', 'POST', { roomId, startTime: s.startTime }), 'Booked')}>
            {time(s.startTime)}
          </button>
        ))}
      </div>
      <h2>My bookings</h2>
      {mine.length === 0 && <p>No upcoming bookings.</p>}
      <ul>
        {mine.map((b) => (
          <li key={b._id}>
            <span>{b.room?.name}, {new Date(b.startTime).toLocaleString()}</span>
            <button onClick={() => act(() => api(`/bookings/${b._id}`, 'DELETE'), 'Cancelled')}>Cancel</button>
          </li>
        ))}
      </ul>
    </>
  );
}