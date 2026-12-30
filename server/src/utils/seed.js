import "dotenv/config";
import { connectDB, disconnectDB } from "../config/db.js";
import { seedDatabase } from "./seedData.js";

const reset = process.argv.includes("--reset");

try {
  await connectDB();
  await seedDatabase({ reset });
} catch (err) {
  console.error("[seed] Failed:", err.message);
  process.exitCode = 1;
} finally {
  await disconnectDB();
}
