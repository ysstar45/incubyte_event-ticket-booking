import React, { createContext, useContext, useMemo, useState } from "react";

const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const storedUser = sessionStorage.getItem("event-ticket-user");
    return storedUser ? JSON.parse(storedUser) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);

  function signIn(session) {
    sessionStorage.setItem("event-ticket-token", session.token);
    sessionStorage.setItem("event-ticket-user", JSON.stringify(session.user));
    setUser(session.user);
  }

  function signOut() {
    sessionStorage.removeItem("event-ticket-token");
    sessionStorage.removeItem("event-ticket-user");
    setUser(null);
  }

  const value = useMemo(() => ({ user, signIn, signOut }), [user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
