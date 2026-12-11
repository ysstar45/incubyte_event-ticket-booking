import React, { useState } from "react";
import { apiRequest } from "../api";

export default function EventCard({ event, onBooked }) {
  const [tickets, setTickets] = useState(1);
  const [message, setMessage] = useState("");
  const [isBooking, setIsBooking] = useState(false);
  const hasStarted = new Date(event.dateTime).getTime() <= Date.now();
  const soldOut = event.seatsAvailable < 1;
  const cannotBook = hasStarted || soldOut;

  async function handleBook() {
    setMessage("");
    setIsBooking(true);
    try {
      await apiRequest(`/events/${event.id}/book`, {
        method: "POST",
        body: { tickets: Number(tickets) },
      });
      setMessage("You're booked. See you there!");
      await onBooked();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setIsBooking(false);
    }
  }

  return (
    <article className="event-card flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className="event-art flex h-36 items-end justify-between p-5">
        <span className="rounded-full bg-white/85 px-3 py-1 text-xs font-bold uppercase tracking-wider text-ink">
          {event.category}
        </span>
        <span className="text-4xl" aria-hidden="true">
          {event.category === "sports" ? "🏟️" : event.category === "theatre" ? "🎭" : event.category === "conference" ? "🎙️" : "🎶"}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-4">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-coral">
            {new Date(event.dateTime).toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </p>
          <h2 className="text-xl font-bold tracking-tight text-ink">{event.name}</h2>
          <p className="mt-1 text-sm text-slate-500">{event.venue}</p>
        </div>
        <div className="mt-auto flex items-center justify-between border-t border-slate-100 py-4">
          <div>
            <p className="text-lg font-bold text-ink">
              ${Number(event.ticketPrice).toFixed(2)}
            </p>
            <p className="text-xs text-slate-500">
              {event.seatsAvailable} seats left
            </p>
          </div>
          <label className="text-xs font-semibold text-slate-500">
            Tickets
            <input
              aria-label={`Tickets for ${event.name}`}
              className="ml-2 w-16 rounded-lg border border-slate-300 px-2 py-2 text-sm text-ink"
              type="number"
              min="1"
              max={event.seatsAvailable}
              value={tickets}
              disabled={cannotBook}
              onChange={(change) => setTickets(change.target.value)}
            />
          </label>
        </div>
        <button
          className="button-primary w-full"
          disabled={cannotBook || Number(tickets) < 1 || Number(tickets) > event.seatsAvailable || isBooking}
          onClick={handleBook}
        >
          {isBooking
            ? "Booking..."
            : hasStarted
              ? "Event started"
              : soldOut
                ? "Sold out"
                : "Book tickets"}
        </button>
        {message && (
          <p className="mt-3 text-sm text-slate-600" role="status">
            {message}
          </p>
        )}
      </div>
    </article>
  );
}
