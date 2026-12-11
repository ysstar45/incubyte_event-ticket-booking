const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const request = require("supertest");
const { connectTestDatabase } = require("./helpers/connectTestDatabase");

process.env.JWT_SECRET = "test-secret-for-event-search";

const app = require("../src/app");
const Event = require("../src/models/Event");
const User = require("../src/models/User");

let mongoServer;
let userToken;

const searchFixtures = [
  {
    eventCode: "JAZZ-001",
    name: "Jazz Evening",
    venue: "Riverside Hall",
    category: "concert",
    dateTime: new Date(Date.now() + 2 * 86400000),
    ticketPrice: 40,
    seatsAvailable: 100,
  },
  {
    eventCode: "TECH-001",
    name: "Technology Summit",
    venue: "City Conference Center",
    category: "conference",
    dateTime: new Date(Date.now() + 8 * 86400000),
    ticketPrice: 120,
    seatsAvailable: 75,
  },
  {
    eventCode: "SPORT-001",
    name: "Championship Match",
    venue: "Riverside Stadium",
    category: "sports",
    dateTime: new Date(Date.now() + 15 * 86400000),
    ticketPrice: 65,
    seatsAvailable: 200,
  },
];

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await connectTestDatabase(mongoServer);
});

beforeEach(async () => {
  await Event.deleteMany({});
  await User.deleteMany({});
  const user = await User.create({
    name: "Search User",
    email: "search@example.com",
    password: "already-hashed-test-password",
  });
  userToken = jwt.sign({ userId: user.id }, process.env.JWT_SECRET);
  await Event.create(searchFixtures);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe("GET /api/events/search", () => {
  it("filters by case-insensitive event name, venue, and category", async () => {
    const nameResponse = await request(app)
      .get("/api/events/search?name=jAzZ")
      .set("Authorization", `Bearer ${userToken}`);
    const venueResponse = await request(app)
      .get("/api/events/search?venue=conference")
      .set("Authorization", `Bearer ${userToken}`);
    const categoryResponse = await request(app)
      .get("/api/events/search?category=sports")
      .set("Authorization", `Bearer ${userToken}`);

    expect(nameResponse.status).toBe(200);
    expect(venueResponse.status).toBe(200);
    expect(categoryResponse.status).toBe(200);
    expect(nameResponse.body.events.map((event) => event.eventCode)).toEqual([
      "JAZZ-001",
    ]);
    expect(venueResponse.body.events.map((event) => event.eventCode)).toEqual([
      "TECH-001",
    ]);
    expect(categoryResponse.body.events.map((event) => event.eventCode)).toEqual([
      "SPORT-001",
    ]);
  });

  it("combines date and price ranges", async () => {
    const response = await request(app)
      .get(
        `/api/events/search?startDate=${encodeURIComponent(
          new Date(Date.now() + 86400000).toISOString(),
        )}&endDate=${encodeURIComponent(
          new Date(Date.now() + 10 * 86400000).toISOString(),
        )}&minPrice=30&maxPrice=50`,
      )
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.events.map((event) => event.eventCode)).toEqual([
      "JAZZ-001",
    ]);
  });

  it("rejects malformed range filters with a clear client error", async () => {
    const response = await request(app)
      .get("/api/events/search?startDate=not-a-date&minPrice=cheap")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/startDate/i);
  });
});
