import React, { useEffect, useState } from "react";
import { apiRequest } from "../api";
import { ErrorMessage } from "./LoginPage";

const emptyEvent = {
  eventCode: "",
  name: "",
  venue: "",
  category: "concert",
  dateTime: "",
  ticketPrice: "",
  seatsAvailable: "",
};

export default function AdminPage() {
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState(emptyEvent);
  const [editingId, setEditingId] = useState("");
  const [seatCounts, setSeatCounts] = useState({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  async function loadEvents() {
    try {
      const result = await apiRequest("/events");
      setEvents(result.events);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadEvents();
  }, []);

  function updateForm(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function saveEvent(submission) {
    submission.preventDefault();
    setMessage("");
    setError("");
    const payload = {
      ...form,
      dateTime: new Date(form.dateTime).toISOString(),
      ticketPrice: Number(form.ticketPrice),
      seatsAvailable: Number(form.seatsAvailable),
    };
    try {
      if (editingId) {
        await apiRequest(`/events/${editingId}`, { method: "PUT", body: payload });
        setMessage("Event updated.");
      } else {
        await apiRequest("/events", { method: "POST", body: payload });
        setMessage("Event created.");
      }
      setForm(emptyEvent);
      setEditingId("");
      await loadEvents();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  function editEvent(event) {
    setEditingId(event.id);
    setForm({
      eventCode: event.eventCode,
      name: event.name,
      venue: event.venue,
      category: event.category,
      dateTime: new Date(event.dateTime).toISOString().slice(0, 16),
      ticketPrice: String(event.ticketPrice),
      seatsAvailable: String(event.seatsAvailable),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteEvent(eventId) {
    setError("");
    setMessage("");
    try {
      await apiRequest(`/events/${eventId}`, { method: "DELETE" });
      setMessage("Event deleted.");
      await loadEvents();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function addSeats(eventId) {
    setError("");
    setMessage("");
    try {
      await apiRequest(`/events/${eventId}/add-seats`, {
        method: "POST",
        body: { seats: Number(seatCounts[eventId]) },
      });
      setMessage("Seats added.");
      setSeatCounts((current) => ({ ...current, [eventId]: "" }));
      await loadEvents();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <section>
      <p className="eyebrow">BACKSTAGE</p>
      <h1 className="section-title mb-2">Event management</h1>
      <p className="mb-8 text-slate-500">Create the moments people will remember.</p>
      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <form className="admin-form h-fit space-y-4 rounded-3xl border border-slate-200 bg-white p-6" onSubmit={saveEvent}>
          <h2 className="text-xl font-bold text-ink">
            {editingId ? "Update event" : "Add an event"}
          </h2>
          <AdminField label="Event code" value={form.eventCode} onChange={(value) => updateForm("eventCode", value)} required />
          <AdminField label="Name" value={form.name} onChange={(value) => updateForm("name", value)} required />
          <AdminField label="Venue" value={form.venue} onChange={(value) => updateForm("venue", value)} required />
          <label className="filter-label">
            Category
            <select className="form-input mt-1" value={form.category} onChange={(change) => updateForm("category", change.target.value)}>
              <option value="concert">Concert</option>
              <option value="conference">Conference</option>
              <option value="sports">Sports</option>
              <option value="theatre">Theatre</option>
            </select>
          </label>
          <AdminField label="Date and time" type="datetime-local" value={form.dateTime} onChange={(value) => updateForm("dateTime", value)} required />
          <div className="grid grid-cols-2 gap-3">
            <AdminField label="Ticket price" type="number" value={form.ticketPrice} onChange={(value) => updateForm("ticketPrice", value)} required />
            <AdminField label="Seats available" type="number" value={form.seatsAvailable} onChange={(value) => updateForm("seatsAvailable", value)} required />
          </div>
          {error && <ErrorMessage>{error}</ErrorMessage>}
          {message && <p className="text-sm font-semibold text-emerald-700" role="status">{message}</p>}
          <div className="flex gap-2">
            <button className="button-primary flex-1" type="submit">
              {editingId ? "Save changes" : "Create event"}
            </button>
            {editingId && (
              <button
                className="button-secondary"
                type="button"
                onClick={() => {
                  setEditingId("");
                  setForm(emptyEvent);
                }}
              >
                Cancel edit
              </button>
            )}
          </div>
        </form>

        <div>
          <h2 className="mb-4 text-xl font-bold text-ink">Upcoming events</h2>
          {isLoading ? (
            <p className="py-8 text-center text-slate-500">Loading events...</p>
          ) : events.length ? (
            <div className="space-y-4">
              {events.map((event) => (
                <article className="rounded-2xl border border-slate-200 bg-white p-5" key={event.id}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-coral">{event.eventCode}</p>
                      <h3 className="mt-1 font-bold text-ink">{event.name}</h3>
                      <p className="text-sm text-slate-500">{event.venue} · {event.seatsAvailable} seats</p>
                    </div>
                    <div className="flex gap-2">
                      <button className="button-secondary !px-3 !py-2" onClick={() => editEvent(event)}>Edit</button>
                      <button className="button-secondary !px-3 !py-2 text-red-700" onClick={() => deleteEvent(event.id)}>Delete</button>
                    </div>
                  </div>
                  <div className="mt-4 flex gap-2 border-t border-slate-100 pt-4">
                    <input
                      aria-label={`Seats to add for ${event.name}`}
                      className="form-input !mt-0 max-w-36"
                      min="1"
                      placeholder="Seats to add"
                      type="number"
                      value={seatCounts[event.id] || ""}
                      onChange={(change) => setSeatCounts((current) => ({ ...current, [event.id]: change.target.value }))}
                    />
                    <button className="button-secondary" disabled={!seatCounts[event.id] || Number(seatCounts[event.id]) < 1} onClick={() => addSeats(event.id)}>
                      Add seats
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-slate-500">No upcoming events to manage.</p>
          )}
        </div>
      </div>
    </section>
  );
}

function AdminField({ label, type = "text", value, onChange, required = false }) {
  const id = label.toLowerCase().replaceAll(" ", "-");
  return (
    <label className="filter-label">
      {label}
      <input
        className="form-input mt-1"
        id={id}
        min={type === "number" ? "0" : undefined}
        step={label === "Ticket price" ? "0.01" : type === "number" ? "1" : undefined}
        type={type}
        value={value}
        required={required}
        onChange={(change) => onChange(change.target.value)}
      />
    </label>
  );
}
