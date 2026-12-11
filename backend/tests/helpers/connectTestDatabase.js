const mongoose = require("mongoose");
const os = require("os");

async function connectTestDatabase(mongoServer) {
  await mongoose.connect(mongoServer.getUri(), {
    runtimeAdapters: { os },
  });
}

module.exports = { connectTestDatabase };
