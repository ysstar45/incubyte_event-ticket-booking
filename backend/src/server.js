require("dotenv").config();

const mongoose = require("mongoose");
const app = require("./app");

async function startServer() {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI must be configured");
  }
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET must be configured");
  }

  await mongoose.connect(process.env.MONGODB_URI);
  const port = Number(process.env.PORT) || 5000;
  return app.listen(port, () => {
    console.log(`Event Ticket Booking API listening on port ${port}`);
  });
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error("Failed to start the API server", error);
    process.exitCode = 1;
  });
}

module.exports = { startServer };
