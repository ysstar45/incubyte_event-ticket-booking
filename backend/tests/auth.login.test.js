const bcrypt = require("bcrypt");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const request = require("supertest");
const { connectTestDatabase } = require("./helpers/connectTestDatabase");

process.env.JWT_SECRET = "test-secret-for-login";

const app = require("../src/app");
const User = require("../src/models/User");

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await connectTestDatabase(mongoServer);
});

beforeEach(async () => {
  await User.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe("POST /api/auth/login", () => {
  it("authenticates a user with valid credentials", async () => {
    const password = "a-secure-password";
    await User.create({
      name: "Alex Example",
      email: "alex@example.com",
      password: await bcrypt.hash(password, 12),
    });

    const response = await request(app)
      .post("/api/auth/login")
      .send({ email: "alex@example.com", password });

    expect(response.status).toBe(200);
    expect(response.body.user.email).toBe("alex@example.com");
    expect(response.body.token).toEqual(expect.any(String));
  });

  it("rejects an incorrect password without revealing account details", async () => {
    await User.create({
      name: "Alex Example",
      email: "alex@example.com",
      password: await bcrypt.hash("correct-password", 12),
    });

    const response = await request(app)
      .post("/api/auth/login")
      .send({ email: "alex@example.com", password: "wrong-password" });

    expect(response.status).toBe(401);
    expect(response.body.message).toBe("Invalid email or password");
  });
});
