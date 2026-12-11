const Booking = require("../models/Booking");
const Event = require("../models/Event");
const { isPositiveInteger } = require("../utils/quantity");

function bookingError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function toPublicBooking(booking) {
  return booking.toObject({ virtuals: true });
}

async function allocateSeats(eventId, tickets) {
  const event = await Event.findOneAndUpdate(
    {
      _id: eventId,
      dateTime: { $gt: new Date() },
      seatsAvailable: { $gte: tickets },
    },
    { $inc: { seatsAvailable: -tickets } },
    { returnDocument: "after" },
  );
  if (event) {
    return event;
  }

  const latestEvent = await Event.findById(eventId);
  if (!latestEvent) {
    throw bookingError("Event not found", 404);
  }
  if (latestEvent.dateTime <= new Date()) {
    throw bookingError("This event has already started", 400);
  }
  throw bookingError("Not enough seats available", 409);
}

async function createBooking(userId, eventId, tickets) {
  if (!isPositiveInteger(tickets)) {
    throw bookingError("Tickets must be a whole number of at least 1", 400);
  }

  const now = new Date();
  const eventBeforeBooking = await Event.findById(eventId);
  if (!eventBeforeBooking) {
    throw bookingError("Event not found", 404);
  }
  if (eventBeforeBooking.dateTime <= now) {
    throw bookingError("This event has already started", 400);
  }

  const event = await allocateSeats(eventId, tickets);

  try {
    const booking = await Booking.create({
      user: userId,
      event: event.id,
      tickets,
      totalPrice: event.ticketPrice * tickets,
    });
    return toPublicBooking(booking);
  } catch (error) {
    await Event.updateOne({ _id: event.id }, { $inc: { seatsAvailable: tickets } });
    throw error;
  }
}

async function listMyBookings(userId) {
  const bookings = await Booking.find({ user: userId })
    .populate("event", "eventCode name venue category dateTime ticketPrice")
    .sort({ bookedAt: -1 });
  return bookings.map(toPublicBooking);
}

async function cancelBooking(userId, bookingId) {
  const booking = await Booking.findById(bookingId);
  if (!booking) {
    throw bookingError("Booking not found", 404);
  }
  if (String(booking.user) !== String(userId)) {
    throw bookingError("You can only cancel your own bookings", 403);
  }
  if (booking.status !== "confirmed") {
    throw bookingError("Booking has already been cancelled", 409);
  }

  const event = await Event.findById(booking.event);
  if (!event) {
    throw bookingError("Event not found", 404);
  }
  if (event.dateTime <= new Date()) {
    throw bookingError("The event has already started", 400);
  }

  const cancelledBooking = await Booking.findOneAndUpdate(
    { _id: bookingId, user: userId, status: "confirmed" },
    { $set: { status: "cancelled" } },
    { returnDocument: "after" },
  );
  if (!cancelledBooking) {
    const currentBooking = await Booking.findById(bookingId);
    if (!currentBooking) {
      throw bookingError("Booking not found", 404);
    }
    if (String(currentBooking.user) !== String(userId)) {
      throw bookingError("You can only cancel your own bookings", 403);
    }
    throw bookingError("Booking has already been cancelled", 409);
  }

  let updatedEvent;
  try {
    updatedEvent = await Event.findOneAndUpdate(
      { _id: event.id, dateTime: { $gt: new Date() } },
      { $inc: { seatsAvailable: cancelledBooking.tickets } },
      { returnDocument: "after" },
    );
  } catch (error) {
    await Booking.updateOne(
      { _id: cancelledBooking.id, status: "cancelled" },
      { $set: { status: "confirmed" } },
    );
    throw error;
  }

  if (!updatedEvent) {
    await Booking.updateOne(
      { _id: cancelledBooking.id, status: "cancelled" },
      { $set: { status: "confirmed" } },
    );
    const currentEvent = await Event.findById(event.id);
    if (!currentEvent) {
      throw bookingError("Event not found", 404);
    }
    throw bookingError("The event has already started", 400);
  }

  return toPublicBooking(cancelledBooking);
}

module.exports = { createBooking, listMyBookings, cancelBooking };
