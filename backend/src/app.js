const express = require("express");
const authRoutes = require("./routes/authRoutes");
const eventRoutes = require("./routes/eventRoutes");

function getErrorDetails(error) {
  if (error.code === 11000) {
    const duplicateField = Object.keys(error.keyPattern || {})[0];
    if (duplicateField === "eventCode") {
      return { status: 409, message: "Event code already exists" };
    }
    if (duplicateField === "email") {
      return { status: 409, message: "An account with this email already exists" };
    }
    return {
      status: 409,
      message: "A record with this unique value already exists",
    };
  }
  if (error.name === "ValidationError") {
    return { status: 400, message: error.message };
  }

  return {
    status: error.statusCode || 500,
    message: error.message || "Internal server error",
  };
}

const app = express();

app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);

app.use((error, request, response, next) => {
  const details = getErrorDetails(error);
  response.status(details.status).json({ message: details.message });
});

module.exports = app;
