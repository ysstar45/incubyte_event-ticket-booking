import React, { useEffect, useState } from "react";
import { apiRequest } from "../api";
import { ErrorMessage } from "./LoginPage";

export default function BookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  async function loadBookings() {
    setError("");
    try {
      const result = await apiRequest("/bookings/me");
      setBookings(result.bookings);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadBookings();
  }, []);

  async function cancelBooking(bookingId) {
    setError("");
    try {
      const result = await apiRequest(`/bookings/${bookingId}/cancel`, {
        method: "POST",
      });
      setBookings((current) =>
        current.map((booking) =>
          booking.id === result.booking.id ? result.booking : booking,
        ),
      );
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <section>
      <p className="eyebrow">YOUR PLANS</p>
      <h1 className="section-title mb-2">My bookings</h1>
      <p className="mb-8 text-slate-500">All your tickets, together in one place.</p>
      {error && <ErrorMessage>{error}</ErrorMessage>}
      {isLoading ? (
        <p className="py-12 text-center text-slate-500">Loading your bookings...</p>
      ) : bookings.length ? (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const canCancel =
              booking.status === "confirmed" &&
              booking.event &&
              new Date(booking.event.dateTime).getTime() > Date.now();
            return (
              <article className="booking-row flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between" key={booking.id}>
                <div>
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-bold text-ink">
                      {booking.event?.name || "Event no longer available"}
                    </h2>
                    <span className={`status-pill ${booking.status === "confirmed" ? "status-confirmed" : "status-cancelled"}`}>
                      {booking.status}
                    </span>
                  </div>
                  <p className="text-sm text-slate-500">
                    {booking.event?.venue || "Venue unavailable"}
                    {booking.event?.dateTime &&
                      ` · ${new Date(booking.event.dateTime).toLocaleString()}`}
                  </p>
                  <p className="mt-2 text-sm font-medium text-slate-700">
                    {booking.tickets} {booking.tickets === 1 ? "ticket" : "tickets"} · $
                    {Number(booking.totalPrice).toFixed(2)}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Booked {new Date(booking.bookedAt).toLocaleDateString()}
                  </p>
                </div>
                {canCancel && (
                  <button
                    className="button-secondary shrink-0 border-red-200 text-red-700 hover:bg-red-50"
                    onClick={() => cancelBooking(booking.id)}
                  >
                    Cancel booking
                  </button>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        <div className="empty-panel rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <p className="text-lg font-bold text-ink">Your calendar is wide open.</p>
          <p className="mt-2 text-sm text-slate-500">Book an event and it will appear here.</p>
        </div>
      )}
    </section>
  );
}
