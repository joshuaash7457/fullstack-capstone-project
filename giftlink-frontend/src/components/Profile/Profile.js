import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { readJson, urlConfig } from '../../config';
import { useAuth } from '../../context/AuthContext';

export default function Profile() {
  const { token, isLoggedIn, rename, logOut } = useAuth();
  const [profile, setProfile] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) return;
    fetch(`${urlConfig.backendUrl}/api/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then(readJson)
      .then(setProfile)
      .catch((err) => (err.status === 401 ? logOut() : setError(err.message)));
  }, [token, logOut]);

  if (!isLoggedIn) return <Navigate to="/app/login" replace />;

  const update = (event) => setProfile({ ...profile, [event.target.name]: event.target.value });

  const save = async (event) => {
    event.preventDefault();
    setMessage('');
    setError('');
    try {
      const data = await readJson(await fetch(`${urlConfig.backendUrl}/api/auth/update`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ firstName: profile.firstName, lastName: profile.lastName }),
      }));
      rename(data.userName);
      setMessage('Profile saved');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="narrow">
      <h1>Your profile</h1>
      {profile && (
        <form className="form" onSubmit={save}>
          <label>Email<input value={profile.email} disabled /></label>
          <label>First name<input name="firstName" value={profile.firstName} onChange={update} maxLength={50} required /></label>
          <label>Last name<input name="lastName" value={profile.lastName} onChange={update} maxLength={50} required /></label>
          <button type="submit" className="button">Save changes</button>
        </form>
      )}
      {message && <p role="status">{message}</p>}
      {error && <p className="error" role="alert">{error}</p>}
    </section>
  );
}
