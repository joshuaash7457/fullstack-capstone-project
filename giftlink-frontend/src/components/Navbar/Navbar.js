import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Navbar() {
  const { isLoggedIn, userName, logOut } = useAuth();

  return (
    <header className="navbar">
      <Link to="/" className="brand">GiftLink</Link>
      <nav aria-label="Main">
        <NavLink to="/app" end>Gifts</NavLink>
        <NavLink to="/app/search">Search</NavLink>
        {isLoggedIn ? (
          <>
            <NavLink to="/app/profile">{userName}</NavLink>
            <button type="button" className="link" onClick={logOut}>Log out</button>
          </>
        ) : (
          <>
            <NavLink to="/app/login">Log in</NavLink>
            <NavLink to="/app/register">Register</NavLink>
          </>
        )}
      </nav>
    </header>
  );
}
