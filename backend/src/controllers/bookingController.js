const bookingService = require("../services/bookingService");

async function createBooking(request, response, next) {
  try {
    const booking = await bookingService.createBooking(
      request.user.id,
      request.params.id,
      request.body.tickets,
    );
    response.status(201).json({ booking });
  } catch (error) {
    next(error);
  }
}

async function listMyBookings(request, response, next) {
  try {
    const bookings = await bookingService.listMyBookings(request.user.id);
    response.status(200).json({ bookings });
  } catch (error) {
    next(error);
  }
}

async function cancelBooking(request, response, next) {
  try {
    const booking = await bookingService.cancelBooking(
      request.user.id,
      request.params.id,
    );
    response.status(200).json({ booking });
  } catch (error) {
    next(error);
  }
}

module.exports = { createBooking, listMyBookings, cancelBooking };
