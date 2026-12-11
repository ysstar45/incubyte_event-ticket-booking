const eventService = require("../services/eventService");

async function createEvent(request, response, next) {
  try {
    const event = await eventService.createEvent(request.body);
    response.status(201).json({ event });
  } catch (error) {
    next(error);
  }
}

async function listUpcomingEvents(request, response, next) {
  try {
    const events = await eventService.listUpcomingEvents();
    response.status(200).json({ events });
  } catch (error) {
    next(error);
  }
}

async function searchEvents(request, response, next) {
  try {
    const events = await eventService.searchEvents(request.query);
    response.status(200).json({ events });
  } catch (error) {
    next(error);
  }
}

async function addSeats(request, response, next) {
  try {
    const event = await eventService.addSeats(
      request.params.id,
      request.body.seats,
    );
    if (!event) {
      return response.status(404).json({ message: "Event not found" });
    }
    return response.status(200).json({ event });
  } catch (error) {
    return next(error);
  }
}

async function updateEvent(request, response, next) {
  try {
    const event = await eventService.updateEvent(request.params.id, request.body);
    if (!event) {
      return response.status(404).json({ message: "Event not found" });
    }
    return response.status(200).json({ event });
  } catch (error) {
    return next(error);
  }
}

async function deleteEvent(request, response, next) {
  try {
    const deleted = await eventService.deleteEvent(request.params.id);
    if (!deleted) {
      return response.status(404).json({ message: "Event not found" });
    }
    return response.status(204).end();
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createEvent,
  listUpcomingEvents,
  searchEvents,
  addSeats,
  updateEvent,
  deleteEvent,
};
