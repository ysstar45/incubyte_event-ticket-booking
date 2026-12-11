const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const request = require("supertest");
const { connectTestDatabase } = require("./helpers/connectTestDatabase");

process.env.JWT_SECRET = "test-secret-for-cancellation";

const app = require("../src/app");
const Booking = require("../src/models/Booking");
const Event = require("../src/models/Event");
const User = require("../src/models/User");

let mongoServer;
let booking;
let event;
let owner;
let ownerToken;
let otherToken;

async function createToken(name, email) {
  const user = await User.create({
    name,
    email,
    password: "already-hashed-test-password",
  });
  return { user, token: jwt.sign({ userId: user.id }, process.env.JWT_SECRET) };
}

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await connectTestDatabase(mongoServer);
});

beforeEach(async () => {
  await Booking.deleteMany({});
  await Event.deleteMany({});
  await User.deleteMany({});
  const ownerSession = await createToken("Booking Owner", "owner@example.com");
  const otherSession = await createToken("Other User", "other@example.com");
  owner = ownerSession.user;
  ownerToken = ownerSession.token;
  otherToken = otherSession.token;
  event = await Event.create({
    eventCode: "CANCEL-001",
    name: "Live Music Night",
    venue: "Central Hall",
    category: "concert",
    dateTime: new Date(Date.now() + 86400000),
    ticketPrice: 40,
    seatsAvailable: 3,
  });
  booking = await Booking.create({
    user: owner.id,
    event: event.id,
    tickets: 2,
    totalPrice: 80,
    status: "confirmed",
  });
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe("POST /api/bookings/:id/cancel", () => {
  it("cancels the owner's booking before the event and returns its seats", async () => {
    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set("Authorization", `Bearer ${ownerToken}`);

    expect(response.status).toBe(200);
    expect(response.body.booking.status).toBe("cancelled");
    expect((await Booking.findById(booking.id)).status).toBe("cancelled");
    expect((await Event.findById(event.id)).seatsAvailable).toBe(5);
  });

  it("prevents a different user from cancelling the booking", async () => {
    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set("Authorization", `Bearer ${otherToken}`);

    expect(response.status).toBe(403);
    expect((await Booking.findById(booking.id)).status).toBe("confirmed");
    expect((await Event.findById(event.id)).seatsAvailable).toBe(3);
  });

  it("rejects cancellation after the event starts", async () => {
    await Event.findByIdAndUpdate(event.id, {
      dateTime: new Date(Date.now() - 1000),
    });

    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set("Authorization", `Bearer ${ownerToken}`);

    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/event has already started/i);
    expect((await Booking.findById(booking.id)).status).toBe("confirmed");
    expect((await Event.findById(event.id)).seatsAvailable).toBe(3);
  });

  it("does not cancel twice or return seats more than once", async () => {
    const firstResponse = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set("Authorization", `Bearer ${ownerToken}`);
    const secondResponse = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set("Authorization", `Bearer ${ownerToken}`);

    expect(firstResponse.status).toBe(200);
    expect(secondResponse.status).toBe(409);
    expect((await Event.findById(event.id)).seatsAvailable).toBe(5);
  });

  it("returns seats only once when two cancellation requests race", async () => {
    const responses = await Promise.all([
      request(app)
        .post(`/api/bookings/${booking.id}/cancel`)
        .set("Authorization", `Bearer ${ownerToken}`),
      request(app)
        .post(`/api/bookings/${booking.id}/cancel`)
        .set("Authorization", `Bearer ${ownerToken}`),
    ]);

    expect(responses.map((response) => response.status).sort()).toEqual([200, 409]);
    expect((await Event.findById(event.id)).seatsAvailable).toBe(5);
  });
});
