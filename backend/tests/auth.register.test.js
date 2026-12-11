const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const request = require("supertest");
const { connectTestDatabase } = require("./helpers/connectTestDatabase");

process.env.JWT_SECRET = "test-secret-for-registration";

const app = require("../src/app");
const User = require("../src/models/User");

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await connectTestDatabase(mongoServer);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe("POST /api/auth/register", () => {
  it("creates a user with a hashed password and returns an authentication token", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Alex Example",
        email: "alex@example.com",
        password: "a-secure-password",
      });

    expect(response.status).toBe(201);
    expect(response.body.user).toMatchObject({
      name: "Alex Example",
      email: "alex@example.com",
      role: "user",
    });
    expect(response.body.token).toEqual(expect.any(String));

    const storedUser = await User.findOne({ email: "alex@example.com" });
    expect(storedUser.password).not.toBe("a-secure-password");
  });
});
