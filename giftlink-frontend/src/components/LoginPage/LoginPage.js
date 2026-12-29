import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { readJson, urlConfig } from '../../config';
import { useAuth } from '../../context/AuthContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { token, logIn } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (event) => {
    event.preventDefault();
    setError('');
    try {
      const response = await fetch(`${urlConfig.backendUrl}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : '',
        },
        body: JSON.stringify({ email, password }),
      });
      const data = await readJson(response);
      logIn(data.authtoken, data.userName);
      navigate('/app');
    } catch (err) {
      setPassword('');
      setError(err.message);
    }
  };

  return (
    <section className="narrow">
      <h1>Log in</h1>
      <form className="form" onSubmit={handleLogin}>
        <label>Email
          <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label>Password
          <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" className="button">Log in</button>
      </form>
      <p>New here? <Link to="/app/register">Register</Link></p>
    </section>
  );
}
