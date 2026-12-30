import express from "express";
import cors from "cors";
import morgan from "morgan";
import applicationRoutes from "./routes/applications.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: process.env.CLIENT_ORIGIN
        ? process.env.CLIENT_ORIGIN.split(",").map((o) => o.trim())
        : true,
    })
  );
  app.use(express.json({ limit: "1mb" }));

  if (process.env.NODE_ENV !== "test") {
    app.use(morgan("dev"));
  }

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", app: "applytrack-api" });
  });

  app.use("/api/applications", applicationRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
