const express = require("express");
const {
  createEvent,
  listUpcomingEvents,
  searchEvents,
  addSeats,
  updateEvent,
  deleteEvent,
} = require("../controllers/eventController");
const { createBooking } = require("../controllers/bookingController");
const { authenticate, requireAdmin } = require("../middleware/authenticate");

const router = express.Router();

router.use(authenticate);
router.get("/search", searchEvents);
router.get("/", listUpcomingEvents);
router.post("/:id/book", createBooking);
router.post("/:id/add-seats", requireAdmin, addSeats);
router.post("/", requireAdmin, createEvent);
router.put("/:id", requireAdmin, updateEvent);
router.delete("/:id", requireAdmin, deleteEvent);

module.exports = router;
