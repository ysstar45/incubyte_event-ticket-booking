const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

function createAuthError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function createToken(user) {
  return jwt.sign(
    { userId: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "1h" },
  );
}

function toPublicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

async function register({ name, email, password } = {}) {
  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string" ||
    !name.trim() ||
    !email.trim() ||
    !password
  ) {
    throw createAuthError("Name, email, and password are required", 400);
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw createAuthError(
      "An account with this email already exists",
      409,
    );
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password: hashedPassword,
  });
  return {
    user: toPublicUser(user),
    token: createToken(user),
  };
}

async function login({ email, password } = {}) {
  if (typeof email !== "string" || typeof password !== "string") {
    throw createAuthError("Email and password are required", 400);
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() });
  const passwordMatches = user && (await bcrypt.compare(password, user.password));
  if (!passwordMatches) {
    throw createAuthError("Invalid email or password", 401);
  }

  return {
    user: toPublicUser(user),
    token: createToken(user),
  };
}

module.exports = { register, login };
