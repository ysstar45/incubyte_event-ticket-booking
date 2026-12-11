const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/authRoutes");
const eventRoutes = require("./routes/eventRoutes");
const bookingRoutes = require("./routes/bookingRoutes");

const duplicateFieldMessages = {
  eventCode: "Event code already exists",
  email: "An account with this email already exists",
};

function getErrorDetails(error) {
  if (error.code === 11000) {
    const duplicateField = Object.keys(error.keyPattern || {})[0];
    return {
      status: 409,
      message:
        duplicateFieldMessages[duplicateField] ||
        "A record with this unique value already exists",
    };
  }
  if (error.name === "ValidationError") {
    return { status: 400, message: error.message };
  }
  if (error.name === "CastError") {
    return { status: 404, message: "Requested resource not found" };
  }

  return {
    status: error.statusCode || 500,
    message: error.message || "Internal server error",
  };
}

const app = express();

app.use(
  cors({
    origin: process.env.FRONTEND_ORIGIN || "http://localhost:5173",
  }),
);
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/bookings", bookingRoutes);

app.use((error, request, response, next) => {
  const details = getErrorDetails(error);
  response.status(details.status).json({ message: details.message });
});

module.exports = app;
