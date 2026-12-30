import "dotenv/config";
import { createApp } from "./app.js";
import { connectDB, disconnectDB } from "./config/db.js";
import { seedDatabase } from "./utils/seedData.js";

const PORT = Number(process.env.PORT) || 5000;

async function start() {
  await connectDB();

  if (process.env.USE_MEMORY_DB === "true" || process.env.AUTO_SEED === "true") {
    await seedDatabase();
  }

  const app = createApp();
  const server = app.listen(PORT, () => {
    console.log(`[server] ApplyTrack API running at http://localhost:${PORT}`);
  });

  const shutdown = async () => {
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

start().catch((err) => {
  console.error("[server] Startup error:", err.message);
  process.exit(1);
});
