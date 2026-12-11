const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const request = require("supertest");
const { connectTestDatabase } = require("./helpers/connectTestDatabase");

process.env.JWT_SECRET = "test-secret-for-event-crud";

const app = require("../src/app");
const User = require("../src/models/User");

let mongoServer;
let adminToken;
let userToken;

function createEvent(overrides = {}) {
  return {
    eventCode: `EVT-${Math.random().toString(36).slice(2, 8)}`,
    name: "Live Music Night",
    venue: "Central Hall",
    category: "concert",
    dateTime: new Date(Date.now() + 86400000).toISOString(),
    ticketPrice: 45,
    seatsAvailable: 100,
    ...overrides,
  };
}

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
  await User.deleteMany({});
  adminToken = await createToken("admin");
  userToken = await createToken("user");
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe("event CRUD", () => {
  it("allows an admin to create, update, and delete an event", async () => {
    const createResponse = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(createEvent());

    expect(createResponse.status).toBe(201);
    expect(createResponse.body.event).toMatchObject({
      name: "Live Music Night",
      eventCode: expect.stringMatching(/^EVT-/),
      seatsAvailable: 100,
    });

    const eventId = createResponse.body.event.id;
    const updateResponse = await request(app)
      .put(`/api/events/${eventId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ name: "Updated Music Night" });

    expect(updateResponse.status).toBe(200);
    expect(updateResponse.body.event.name).toBe("Updated Music Night");

    const deleteResponse = await request(app)
      .delete(`/api/events/${eventId}`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(deleteResponse.status).toBe(204);
  });

  it("lists upcoming events and excludes events that have already started", async () => {
    await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(createEvent({ eventCode: "UPCOMING-1" }));
    await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(
        createEvent({
          eventCode: "PAST-1",
          dateTime: new Date(Date.now() - 86400000).toISOString(),
        }),
      );

    const response = await request(app)
      .get("/api/events")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.events.map((event) => event.eventCode)).toEqual([
      "UPCOMING-1",
    ]);
  });

  it("rejects event management requests from non-admin users", async () => {
    const eventId = "0123456789abcdef01234567";

    const createResponse = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${userToken}`)
      .send(createEvent());
    const updateResponse = await request(app)
      .put(`/api/events/${eventId}`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ name: "Unauthorized update" });
    const deleteResponse = await request(app)
      .delete(`/api/events/${eventId}`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(createResponse.status).toBe(403);
    expect(updateResponse.status).toBe(403);
    expect(deleteResponse.status).toBe(403);
  });

  it("requires authentication to browse events", async () => {
    const response = await request(app).get("/api/events");

    expect(response.status).toBe(401);
  });
});
