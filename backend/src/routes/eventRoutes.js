const express = require("express");
const {
  createEvent,
  listUpcomingEvents,
  updateEvent,
  deleteEvent,
} = require("../controllers/eventController");
const { authenticate, requireAdmin } = require("../middleware/authenticate");

const router = express.Router();

router.use(authenticate);
router.get("/", listUpcomingEvents);
router.post("/", requireAdmin, createEvent);
router.put("/:id", requireAdmin, updateEvent);
router.delete("/:id", requireAdmin, deleteEvent);

module.exports = router;
