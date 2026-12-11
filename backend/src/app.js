const express = require("express");
const authRoutes = require("./routes/authRoutes");

const app = express();

app.use(express.json());
app.use("/api/auth", authRoutes);

app.use((error, request, response, next) => {
  const status = error.statusCode || (error.code === 11000 ? 409 : 500);
  const message =
    error.code === 11000
      ? "An account with this email already exists"
      : error.message || "Internal server error";

  response.status(status).json({ message });
});

module.exports = app;
