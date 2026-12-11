const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const request = require("supertest");
const { connectTestDatabase } = require("./helpers/connectTestDatabase");

process.env.JWT_SECRET = "test-secret-for-booking";

const app = require("../src/app");
const Event = require("../src/models/Event");
const User = require("../src/models/User");

let mongoServer;
let event;
let user;
let userToken;

async function createEvent(overrides = {}) {
  return Event.create({
    eventCode: "BOOKING-001",
    name: "Live Music Night",
    venue: "Central Hall",
    category: "concert",
    dateTime: new Date(Date.now() + 86400000),
    ticketPrice: 27.5,
    seatsAvailable: 5,
    ...overrides,
  });
}

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await connectTestDatabase(mongoServer);
});

beforeEach(async () => {
  await Event.deleteMany({});
  await User.deleteMany({});
  user = await User.create({
    name: "Booking User",
    email: "booking@example.com",
    password: "already-hashed-test-password",
  });
  userToken = jwt.sign({ userId: user.id }, process.env.JWT_SECRET);
  event = await createEvent();
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe("POST /api/events/:id/book", () => {
  it("creates a booking with a price snapshot and decreases available seats", async () => {
    const bookedAtBefore = Date.now();
    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 2 });
    const bookedAtAfter = Date.now();

    expect(response.status).toBe(201);
    expect(response.body.booking).toMatchObject({
      user: user.id,
      event: event.id,
      tickets: 2,
      totalPrice: 55,
      status: "confirmed",
    });
    expect(new Date(response.body.booking.bookedAt).getTime()).toBeGreaterThanOrEqual(
      bookedAtBefore,
    );
    expect(new Date(response.body.booking.bookedAt).getTime()).toBeLessThanOrEqual(
      bookedAtAfter,
    );

    const updatedEvent = await Event.findById(event.id);
    expect(updatedEvent.seatsAvailable).toBe(3);
  });

  it.each([0, -1, 1.5, "two"])(
    "rejects invalid ticket count %p without changing seats",
    async (tickets) => {
      const response = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets });

      expect(response.status).toBe(400);
      expect(response.body.message).toMatch(/whole number.*at least 1/i);
      expect((await Event.findById(event.id)).seatsAvailable).toBe(5);
    },
  );

  it("rejects a request exceeding available seats without changing them", async () => {
    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 6 });

    expect(response.status).toBe(409);
    expect(response.body.message).toMatch(/seats available/i);
    expect((await Event.findById(event.id)).seatsAvailable).toBe(5);
  });

  it("does not allow booking an event that has already started", async () => {
    event = await Event.findByIdAndUpdate(
      event.id,
      { dateTime: new Date(Date.now() - 1000) },
      { returnDocument: "after" },
    );

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 1 });

    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/already started/i);
    expect((await Event.findById(event.id)).seatsAvailable).toBe(5);
  });

  it("prevents concurrent bookings from overselling the event", async () => {
    const responses = await Promise.all([
      request(app)
        .post(`/api/events/${event.id}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets: 4 }),
      request(app)
        .post(`/api/events/${event.id}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets: 4 }),
    ]);

    expect(responses.map((response) => response.status).sort()).toEqual([201, 409]);
    expect((await Event.findById(event.id)).seatsAvailable).toBe(1);
  });
});
