const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const request = require("supertest");
const { connectTestDatabase } = require("./helpers/connectTestDatabase");

process.env.JWT_SECRET = "test-secret-for-add-seats";

const app = require("../src/app");
const Event = require("../src/models/Event");
const User = require("../src/models/User");

let mongoServer;
let event;
let adminToken;
let userToken;

async function createToken(role) {
  const user = await User.create({
    name: `${role} user`,
    email: `${role}@example.com`,
    password: "already-hashed-test-password",
    role,
  });
  return jwt.sign({ userId: user.id }, process.env.JWT_SECRET);
}

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await connectTestDatabase(mongoServer);
});

beforeEach(async () => {
  await Event.deleteMany({});
  await User.deleteMany({});
  adminToken = await createToken("admin");
  userToken = await createToken("user");
  event = await Event.create({
    eventCode: "SEATS-001",
    name: "Live Music Night",
    venue: "Central Hall",
    category: "concert",
    dateTime: new Date(Date.now() + 86400000),
    ticketPrice: 45,
    seatsAvailable: 10,
  });
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe("POST /api/events/:id/add-seats", () => {
  it("allows an admin to add a positive whole number of seats", async () => {
    const response = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ seats: 50 });

    expect(response.status).toBe(200);
    expect(response.body.event.seatsAvailable).toBe(60);
    expect((await Event.findById(event.id)).seatsAvailable).toBe(60);
  });

  it.each([0, -2, 1.5, "ten"])(
    "rejects invalid seat count %p without changing availability",
    async (seats) => {
      const response = await request(app)
        .post(`/api/events/${event.id}/add-seats`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ seats });

      expect(response.status).toBe(400);
      expect(response.body.message).toMatch(/whole number of at least 1/i);
      expect((await Event.findById(event.id)).seatsAvailable).toBe(10);
    },
  );

  it("does not allow normal users to add seats", async () => {
    const response = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ seats: 50 });

    expect(response.status).toBe(403);
    expect((await Event.findById(event.id)).seatsAvailable).toBe(10);
  });
});
