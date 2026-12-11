import React from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function MainLayout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  function handleSignOut() {
    signOut();
    navigate("/login");
  }

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4">
          <NavLink to="/" className="flex items-center gap-3 font-bold text-ink">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-coral text-lg text-white">
              E
            </span>
            <span className="text-lg tracking-tight">Encore</span>
          </NavLink>
          <nav className="flex items-center gap-2 text-sm font-semibold">
            <NavLink className="nav-link" to="/">
              Discover
            </NavLink>
            <NavLink className="nav-link" to="/bookings">
              My bookings
            </NavLink>
            {user.role === "admin" && (
              <NavLink className="nav-link" to="/admin">
                Manage events
              </NavLink>
            )}
          </nav>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-slate-500 sm:inline">
              {user.name}
            </span>
            <button className="button-secondary !px-3 !py-2" onClick={handleSignOut}>
              Sign out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-5 py-8 sm:py-12">
        <Outlet />
      </main>
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-1 px-5 py-6 text-sm text-slate-500 sm:flex-row sm:justify-between">
          <span>Make room for a good night out.</span>
          <span>Encore Events · Ticketing made easy</span>
        </div>
      </footer>
    </div>
  );
}
