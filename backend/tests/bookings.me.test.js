const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const request = require("supertest");
const { connectTestDatabase } = require("./helpers/connectTestDatabase");

process.env.JWT_SECRET = "test-secret-for-my-bookings";

const app = require("../src/app");
const Booking = require("../src/models/Booking");
const Event = require("../src/models/Event");
const User = require("../src/models/User");

let mongoServer;
let owner;
let ownerToken;
let otherUser;
let event;

async function createUser(name, email) {
  return User.create({ name, email, password: "already-hashed-test-password" });
}

async function createBooking(user, bookedAt, tickets) {
  return Booking.create({
    user: user.id,
    event: event.id,
    tickets,
    totalPrice: tickets * event.ticketPrice,
    bookedAt,
    status: "confirmed",
  });
}

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await connectTestDatabase(mongoServer);
});

beforeEach(async () => {
  await Booking.deleteMany({});
  await Event.deleteMany({});
  await User.deleteMany({});
  owner = await createUser("Booking Owner", "owner@example.com");
  otherUser = await createUser("Other User", "other@example.com");
  ownerToken = jwt.sign({ userId: owner.id }, process.env.JWT_SECRET);
  event = await Event.create({
    eventCode: "MYBOOKING-001",
    name: "Live Music Night",
    venue: "Central Hall",
    category: "concert",
    dateTime: new Date(Date.now() + 86400000),
    ticketPrice: 40,
    seatsAvailable: 100,
  });
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe("GET /api/bookings/me", () => {
  it("returns only the authenticated user's bookings with event details", async () => {
    const first = await createBooking(owner, new Date("2026-01-01T10:00:00Z"), 1);
    const second = await createBooking(owner, new Date("2026-01-02T10:00:00Z"), 2);
    await createBooking(otherUser, new Date("2026-01-03T10:00:00Z"), 3);

    const response = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", `Bearer ${ownerToken}`);

    expect(response.status).toBe(200);
    expect(response.body.bookings.map((booking) => booking.id)).toEqual([
      second.id,
      first.id,
    ]);
    expect(response.body.bookings[0]).toMatchObject({
      user: owner.id,
      tickets: 2,
      totalPrice: 80,
      status: "confirmed",
      event: {
        id: event.id,
        name: "Live Music Night",
        venue: "Central Hall",
      },
    });
  });

  it("requires authentication", async () => {
    const response = await request(app).get("/api/bookings/me");

    expect(response.status).toBe(401);
  });
});
