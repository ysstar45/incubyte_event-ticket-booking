const express = require("express");
const { listMyBookings } = require("../controllers/bookingController");
const { authenticate } = require("../middleware/authenticate");

const router = express.Router();

router.use(authenticate);
router.get("/me", listMyBookings);

module.exports = router;
