const jwt = require("jsonwebtoken");
const User = require("../models/User");

async function authenticate(request, response, next) {
  const authorization = request.get("Authorization");
  if (!authorization || !authorization.startsWith("Bearer ")) {
    return response.status(401).json({ message: "Authentication required" });
  }

  try {
    const token = authorization.slice("Bearer ".length);
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.userId);
    if (!user) {
      return response.status(401).json({ message: "Authentication required" });
    }

    request.user = user;
    return next();
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return response.status(401).json({ message: "Authentication required" });
    }
    return next(error);
  }
}

function requireAdmin(request, response, next) {
  if (request.user.role !== "admin") {
    return response.status(403).json({ message: "Admin access required" });
  }
  return next();
}

module.exports = { authenticate, requireAdmin };
