import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { readJson, urlConfig } from '../../config';
import { useAuth } from '../../context/AuthContext';

export default function RegisterPage() {
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '' });
  const [error, setError] = useState('');
  const { logIn } = useAuth();
  const navigate = useNavigate();

  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const handleRegister = async (event) => {
    event.preventDefault();
    setError('');
    try {
      const response = await fetch(`${urlConfig.backendUrl}/api/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(form),
      });
      const data = await readJson(response);
      logIn(data.authtoken, data.userName);
      navigate('/app');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="narrow">
      <h1>Register</h1>
      <form className="form" onSubmit={handleRegister}>
        <label>First name
          <input name="firstName" autoComplete="given-name" value={form.firstName} onChange={update} maxLength={50} required />
        </label>
        <label>Last name
          <input name="lastName" autoComplete="family-name" value={form.lastName} onChange={update} maxLength={50} required />
        </label>
        <label>Email
          <input name="email" type="email" autoComplete="email" value={form.email} onChange={update} required />
        </label>
        <label>Password (at least 8 characters)
          <input name="password" type="password" autoComplete="new-password" minLength={8} maxLength={72} value={form.password} onChange={update} required />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" className="button">Register</button>
      </form>
      <p>Already a member? <Link to="/app/login">Log in</Link></p>
    </section>
  );
}
