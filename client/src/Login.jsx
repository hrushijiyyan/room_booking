import { useState } from 'react';
import { api } from './api';

export default function Login({ onLogin }) {
  const [isNew, setIsNew] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      if (isNew) await api('/auth/register', 'POST', form);
      const { token, name } = await api('/auth/login', 'POST', form);
localStorage.setItem('token', token);
localStorage.setItem('name', name);
      onLogin(token);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form onSubmit={submit}>
      {isNew && <input name="name" placeholder="Name" value={form.name} onChange={change} required />}
      <input name="email" type="email" placeholder="Email" value={form.email} onChange={change} required />
      <input name="password" type="password" placeholder="Password" value={form.password} onChange={change} required minLength={6} />
      <button>{isNew ? 'Register' : 'Log in'}</button>
      <button type="button" onClick={() => setIsNew(!isNew)}>
        {isNew ? 'I have an account' : 'Create an account'}
      </button>
      <p className="error">{error}</p>
    </form>
  );
}