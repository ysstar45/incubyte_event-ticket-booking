const express = require("express");
const authRoutes = require("./routes/authRoutes");
const eventRoutes = require("./routes/eventRoutes");

const app = express();

app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);

app.use((error, request, response, next) => {
  const status =
    error.statusCode ||
    (error.code === 11000 ? 409 : error.name === "ValidationError" ? 400 : 500);
  const message =
    error.code === 11000
      ? "A record with this unique value already exists"
      : error.name === "ValidationError"
        ? error.message
      : error.message || "Internal server error";

  response.status(status).json({ message });
});

module.exports = app;
