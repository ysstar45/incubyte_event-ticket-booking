import React, { useEffect, useState } from "react";
import EventCard from "../components/EventCard";
import { apiRequest } from "../api";
import { ErrorMessage } from "./LoginPage";

const emptyFilters = {
  name: "",
  venue: "",
  category: "",
  startDate: "",
  endDate: "",
  minPrice: "",
  maxPrice: "",
};

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [filters, setFilters] = useState(emptyFilters);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  async function loadEvents(path = "/events") {
    setError("");
    try {
      const result = await apiRequest(path);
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

  function updateFilter(field, value) {
    setFilters((current) => ({ ...current, [field]: value }));
  }

  async function applyFilters(submission) {
    submission.preventDefault();
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) {
        params.set(key, key.endsWith("Date") ? new Date(value).toISOString() : value);
      }
    });
    await loadEvents(params.size ? `/events/search?${params.toString()}` : "/events");
  }

  return (
    <div>
      <section className="discover-hero mb-10 overflow-hidden rounded-[2rem] px-7 py-10 text-white sm:px-10 sm:py-14">
        <div className="max-w-2xl">
          <p className="mb-3 text-sm font-bold tracking-[0.18em] text-white/70">
            YOUR CITY, YOUR NEXT STORY
          </p>
          <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            The best nights don&apos;t plan themselves.
          </h1>
          <p className="mt-4 max-w-xl text-white/75">
            Find live music, theatre, sport, and ideas worth leaving home for.
          </p>
        </div>
        <div className="hero-orbit" aria-hidden="true" />
      </section>

      <section aria-labelledby="events-heading">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">CURATED FOR YOU</p>
            <h2 className="section-title" id="events-heading">Upcoming events</h2>
          </div>
          <span className="text-sm text-slate-500">{events.length} events to explore</span>
        </div>
        <form className="filter-panel mb-8 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4" onSubmit={applyFilters}>
          <FilterInput label="Event name" value={filters.name} onChange={(value) => updateFilter("name", value)} />
          <FilterInput label="Venue" value={filters.venue} onChange={(value) => updateFilter("venue", value)} />
          <label className="filter-label">
            Category
            <select className="form-input mt-1" value={filters.category} onChange={(change) => updateFilter("category", change.target.value)}>
              <option value="">All categories</option>
              <option value="concert">Concert</option>
              <option value="conference">Conference</option>
              <option value="sports">Sports</option>
              <option value="theatre">Theatre</option>
            </select>
          </label>
          <div className="grid grid-cols-2 gap-2">
            <FilterInput label="From" type="date" value={filters.startDate} onChange={(value) => updateFilter("startDate", value)} />
            <FilterInput label="To" type="date" value={filters.endDate} onChange={(value) => updateFilter("endDate", value)} />
          </div>
          <FilterInput label="Minimum price" type="number" value={filters.minPrice} onChange={(value) => updateFilter("minPrice", value)} />
          <FilterInput label="Maximum price" type="number" value={filters.maxPrice} onChange={(value) => updateFilter("maxPrice", value)} />
          <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-2">
            <button className="button-primary flex-1" type="submit">Search events</button>
            <button
              className="button-secondary"
              type="button"
              onClick={() => {
                setFilters(emptyFilters);
                loadEvents();
              }}
            >
              Reset
            </button>
          </div>
        </form>
        {error && <ErrorMessage>{error}</ErrorMessage>}
        {isLoading ? (
          <p className="py-12 text-center text-slate-500">Finding your next event...</p>
        ) : events.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <EventCard key={event.id} event={event} onBooked={() => loadEvents()} />
            ))}
          </div>
        ) : (
          <div className="empty-panel rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <p className="text-lg font-bold text-ink">No events match those filters.</p>
            <p className="mt-2 text-sm text-slate-500">Try widening your search.</p>
          </div>
        )}
      </section>
    </div>
  );
}

function FilterInput({ label, value, onChange, type = "text" }) {
  return (
    <label className="filter-label">
      {label}
      <input
        className="form-input mt-1"
        type={type}
        min={type === "number" ? "0" : undefined}
        value={value}
        onChange={(change) => onChange(change.target.value)}
      />
    </label>
  );
}
