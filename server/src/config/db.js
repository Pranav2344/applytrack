import mongoose from "mongoose";

let memoryServer = null;

export async function connectDB({ uri, useMemory = false } = {}) {
  mongoose.set("strictQuery", true);

  let targetUri = uri || process.env.MONGODB_URI;

  if (useMemory || process.env.USE_MEMORY_DB === "true") {
    const { MongoMemoryServer } = await import("mongodb-memory-server");
    memoryServer = await MongoMemoryServer.create();
    targetUri = memoryServer.getUri("applytrack");
    console.log("[db] Started in-memory MongoDB server");
  }

  if (!targetUri) {
    throw new Error("MONGODB_URI is not set.");
  }

  await mongoose.connect(targetUri);
  console.log(`[db] Connected to MongoDB (${mongoose.connection.name})`);
  return mongoose.connection;
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
