import mongoose from "mongoose";
import { ZodError } from "zod";

export function notFoundHandler(req, res) {
  res.status(404).json({
    error: "Not Found",
    message: `Route ${req.method} ${req.originalUrl} does not exist`,
  });
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: "Validation Error",
      message: err.issues[0]?.message || "Invalid request payload",
      details: err.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
    });
  }

  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({
      error: "Invalid ID",
      message: `Invalid identifier: ${err.value}`,
    });
  }

  if (err instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({
      error: "Validation Error",
      message: err.message,
    });
  }

  const status = err.statusCode || 500;
  if (status >= 500) {
    console.error("[error]", err);
  }

  return res.status(status).json({
    error: status >= 500 ? "Internal Server Error" : "Request Error",
    message: err.isOperational ? err.message : "Something went wrong on the server",
  });
}
