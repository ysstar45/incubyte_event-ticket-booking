require("dotenv").config();

const bcrypt = require("bcrypt");
const mongoose = require("mongoose");
const Event = require("../src/models/Event");
const User = require("../src/models/User");

async function seed() {
  const { MONGODB_URI, ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!MONGODB_URI || !ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error(
      "MONGODB_URI, ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD must be configured",
    );
  }

  await mongoose.connect(MONGODB_URI);
  try {
    const email = ADMIN_EMAIL.trim().toLowerCase();
    const existingAdmin = await User.findOne({ email });
    if (existingAdmin && existingAdmin.role !== "admin") {
      throw new Error(
        `The configured admin email belongs to a non-admin account: ${email}`,
      );
    }
    if (!existingAdmin) {
      await User.create({
        name: ADMIN_NAME.trim(),
        email,
        password: await bcrypt.hash(ADMIN_PASSWORD, 12),
        role: "admin",
      });
    }

    const sampleEvents = [
      {
        eventCode: "SAMPLE-CONCERT-001",
        name: "Summer Sounds",
        venue: "Riverside Park",
        category: "concert",
        dateTime: new Date(Date.now() + 14 * 86400000),
        ticketPrice: 55,
        seatsAvailable: 300,
      },
      {
        eventCode: "SAMPLE-THEATRE-001",
        name: "A Night at the Theatre",
        venue: "Grand Theatre",
        category: "theatre",
        dateTime: new Date(Date.now() + 21 * 86400000),
        ticketPrice: 38,
        seatsAvailable: 120,
      },
      {
        eventCode: "SAMPLE-SPORTS-001",
        name: "City Championship",
        venue: "City Stadium",
        category: "sports",
        dateTime: new Date(Date.now() + 30 * 86400000),
        ticketPrice: 72,
        seatsAvailable: 500,
      },
    ];

    for (const event of sampleEvents) {
      await Event.updateOne(
        { eventCode: event.eventCode },
        { $setOnInsert: event },
        { upsert: true },
      );
    }
    console.log("Seed complete: admin account and sample events are ready.");
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch((error) => {
  console.error("Seeding failed", error);
  process.exitCode = 1;
});
