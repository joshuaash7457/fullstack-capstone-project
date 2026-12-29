import React, { createContext, useContext, useMemo, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => sessionStorage.getItem('auth-token'));
  const [userName, setUserName] = useState(() => sessionStorage.getItem('name'));

  const value = useMemo(() => ({
    token,
    userName,
    isLoggedIn: Boolean(token),
    logIn: (newToken, name) => {
      sessionStorage.setItem('auth-token', newToken);
      sessionStorage.setItem('name', name);
      setToken(newToken);
      setUserName(name);
    },
    rename: (name) => {
      sessionStorage.setItem('name', name);
      setUserName(name);
    },
    logOut: () => {
      sessionStorage.removeItem('auth-token');
      sessionStorage.removeItem('name');
      setToken(null);
      setUserName(null);
    },
  }), [token, userName]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
