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
    { new: true },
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

module.exports = { createBooking, listMyBookings };
