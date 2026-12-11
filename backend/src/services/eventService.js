const Event = require("../models/Event");

function toPublicEvent(event) {
  return event.toObject({ virtuals: true });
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

async function updateEvent(id, changes) {
  const event = await Event.findByIdAndUpdate(id, changes, {
    new: true,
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
  updateEvent,
  deleteEvent,
};
