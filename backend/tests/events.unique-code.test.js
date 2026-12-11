const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const request = require("supertest");
const { connectTestDatabase } = require("./helpers/connectTestDatabase");

process.env.JWT_SECRET = "test-secret-for-unique-event-code";

const app = require("../src/app");
const Event = require("../src/models/Event");
const User = require("../src/models/User");

let mongoServer;
let adminToken;

function createEvent(eventCode, name) {
  return {
    eventCode,
    name,
    venue: "Central Hall",
    category: "concert",
    dateTime: new Date(Date.now() + 86400000).toISOString(),
    ticketPrice: 45,
    seatsAvailable: 100,
  };
}

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await connectTestDatabase(mongoServer);
});

beforeEach(async () => {
  await Event.deleteMany({});
  await User.deleteMany({});
  const admin = await User.create({
    name: "Admin",
    email: "admin@example.com",
    password: "already-hashed-test-password",
    role: "admin",
  });
  adminToken = jwt.sign({ userId: admin.id }, process.env.JWT_SECRET);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe("unique event codes", () => {
  it("rejects creating an event with an event code that already exists", async () => {
    await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(createEvent("MUSIC-001", "First event"));

    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(createEvent("MUSIC-001", "Duplicate event"));

    expect(response.status).toBe(409);
    expect(response.body.message).toBe("Event code already exists");
  });

  it("rejects updating an event to use another event's code", async () => {
    const first = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(createEvent("MUSIC-001", "First event"));
    const second = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(createEvent("MUSIC-002", "Second event"));

    const response = await request(app)
      .put(`/api/events/${second.body.event.id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ eventCode: first.body.event.eventCode });

    expect(response.status).toBe(409);
    expect(response.body.message).toBe("Event code already exists");
  });

  it("allows an event to retain its current event code when updated", async () => {
    const created = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(createEvent("MUSIC-001", "First event"));

    const response = await request(app)
      .put(`/api/events/${created.body.event.id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ eventCode: "MUSIC-001", name: "Renamed event" });

    expect(response.status).toBe(200);
    expect(response.body.event.eventCode).toBe("MUSIC-001");
  });
});
