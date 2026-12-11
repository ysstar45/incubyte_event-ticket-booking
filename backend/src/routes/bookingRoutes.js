const express = require("express");
const {
  listMyBookings,
  cancelBooking,
} = require("../controllers/bookingController");
const { authenticate } = require("../middleware/authenticate");

const router = express.Router();

router.use(authenticate);
router.get("/me", listMyBookings);
router.post("/:id/cancel", cancelBooking);

module.exports = router;
