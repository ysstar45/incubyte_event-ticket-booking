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

module.exports = { createBooking };
