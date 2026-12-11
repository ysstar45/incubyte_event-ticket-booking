const Event = require("../models/Event");
const { isPositiveInteger } = require("../utils/quantity");

function toPublicEvent(event) {
  return event.toObject({ virtuals: true });
}

function filterError(message) {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
}

function parseDateFilter(value, field) {
  if (value === undefined) {
    return null;
  }
  if (typeof value !== "string" || Number.isNaN(Date.parse(value))) {
    throw filterError(`${field} must be a valid date`);
  }
  return new Date(value);
}

function parsePriceFilter(value, field) {
  if (value === undefined) {
    return null;
  }
  if (typeof value !== "string" || value.trim() === "") {
    throw filterError(`${field} must be a non-negative number`);
  }
  const price = Number(value);
  if (!Number.isFinite(price) || price < 0) {
    throw filterError(`${field} must be a non-negative number`);
  }
  return price;
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function addTextFilter(query, filters, field) {
  const value = filters[field];
  if (value === undefined) {
    return;
  }
  if (typeof value !== "string") {
    throw filterError(`${field} must be a string`);
  }
  if (value.trim()) {
    query[field] = { $regex: escapeRegex(value.trim()), $options: "i" };
  }
}

async function createEvent(details) {
  const event = await Event.create(details);
  return toPublicEvent(event);
}

async function listUpcomingEvents() {
  const events = await Event.find({ dateTime: { $gt: new Date() } }).sort({
    dateTime: 1,
  });
  return events.map(toPublicEvent);
}

async function searchEvents(filters) {
  const startDate = parseDateFilter(filters.startDate, "startDate");
  const endDate = parseDateFilter(filters.endDate, "endDate");
  const minPrice = parsePriceFilter(filters.minPrice, "minPrice");
  const maxPrice = parsePriceFilter(filters.maxPrice, "maxPrice");

  if (startDate && endDate && startDate > endDate) {
    throw filterError("startDate must be on or before endDate");
  }
  if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) {
    throw filterError("minPrice must be less than or equal to maxPrice");
  }

  const query = { dateTime: { $gt: new Date() } };
  for (const field of ["name", "venue"]) {
    addTextFilter(query, filters, field);
  }
  if (filters.category !== undefined) {
    if (typeof filters.category !== "string") {
      throw filterError("category must be a string");
    }
    if (filters.category.trim()) {
      query.category = filters.category.trim().toLowerCase();
    }
  }
  if (startDate) {
    query.dateTime.$gte = startDate;
  }
  if (endDate) {
    query.dateTime.$lte = endDate;
  }
  if (minPrice !== null || maxPrice !== null) {
    query.ticketPrice = {};
    if (minPrice !== null) {
      query.ticketPrice.$gte = minPrice;
    }
    if (maxPrice !== null) {
      query.ticketPrice.$lte = maxPrice;
    }
  }

  const events = await Event.find(query).sort({ dateTime: 1 });
  return events.map(toPublicEvent);
}

async function addSeats(eventId, seats) {
  if (!isPositiveInteger(seats)) {
    const error = new Error("Seats must be a whole number of at least 1");
    error.statusCode = 400;
    throw error;
  }

  const event = await Event.findByIdAndUpdate(
    eventId,
    { $inc: { seatsAvailable: seats } },
    { returnDocument: "after", runValidators: true },
  );
  return event ? toPublicEvent(event) : null;
}

async function updateEvent(id, changes) {
  const event = await Event.findByIdAndUpdate(id, changes, {
    returnDocument: "after",
    runValidators: true,
  });
  return event ? toPublicEvent(event) : null;
}

async function deleteEvent(id) {
  const event = await Event.findByIdAndDelete(id);
  return Boolean(event);
}

module.exports = {
  createEvent,
  listUpcomingEvents,
  searchEvents,
  addSeats,
  updateEvent,
  deleteEvent,
};
