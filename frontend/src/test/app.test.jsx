import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { AuthProvider } from "../auth/AuthContext";
import EventCard from "../components/EventCard";
import ProtectedRoute from "../components/ProtectedRoute";

function renderProtectedAdmin() {
  return render(
    <MemoryRouter initialEntries={["/admin"]}>
      <AuthProvider>
        <Routes>
          <Route element={<p>Sign in to continue</p>} path="/login" />
          <Route element={<p>Events dashboard</p>} path="/" />
          <Route
            element={
              <ProtectedRoute requiredRole="admin">
                <p>Admin tools</p>
              </ProtectedRoute>
            }
            path="/admin"
          />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe("protected routes", () => {
  it("redirects signed-out visitors to sign in", () => {
    renderProtectedAdmin();

    expect(screen.getByText("Sign in to continue")).toBeInTheDocument();
  });

  it("redirects normal users away from admin pages", () => {
    sessionStorage.setItem(
      "event-ticket-user",
      JSON.stringify({ id: "user-1", role: "user" }),
    );
    sessionStorage.setItem("event-ticket-token", "user-token");

    renderProtectedAdmin();

    expect(screen.getByText("Events dashboard")).toBeInTheDocument();
    expect(screen.queryByText("Admin tools")).not.toBeInTheDocument();
  });

  it("shows admin pages to administrators", () => {
    sessionStorage.setItem(
      "event-ticket-user",
      JSON.stringify({ id: "admin-1", role: "admin" }),
    );
    sessionStorage.setItem("event-ticket-token", "admin-token");

    renderProtectedAdmin();

    expect(screen.getByText("Admin tools")).toBeInTheDocument();
  });
});

describe("event booking controls", () => {
  const event = {
    id: "event-1",
    category: "concert",
    dateTime: new Date(Date.now() + 86400000).toISOString(),
    name: "Jazz Evening",
    venue: "Riverside Hall",
    ticketPrice: 40,
    seatsAvailable: 4,
  };

  it("disables booking for sold-out and already-started events", () => {
    const { rerender } = render(
      <EventCard event={{ ...event, seatsAvailable: 0 }} onBooked={vi.fn()} />,
    );
    expect(screen.getByRole("button", { name: "Sold out" })).toBeDisabled();

    rerender(
      <EventCard
        event={{
          ...event,
          dateTime: new Date(Date.now() - 1000).toISOString(),
        }}
        onBooked={vi.fn()}
      />,
    );
    expect(screen.getByRole("button", { name: "Event started" })).toBeDisabled();
  });

  it("prevents selecting more tickets than remain", () => {
    render(<EventCard event={event} onBooked={vi.fn()} />);
    const ticketInput = screen.getByRole("spinbutton", {
      name: "Tickets for Jazz Evening",
    });

    fireEvent.change(ticketInput, { target: { value: "5" } });

    expect(
      screen.getByRole("button", { name: "Book tickets" }),
    ).toBeDisabled();
  });
});
