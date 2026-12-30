import { z } from "zod";
import {
  APPLICATION_PRIORITIES,
  APPLICATION_STATUSES,
  APPLICATION_TYPES,
} from "../models/Application.js";

const optionalUrl = z
  .string()
  .trim()
  .refine(
    (val) => val === "" || /^https?:\/\/.+/i.test(val),
    "Job URL must start with http:// or https://"
  )
  .optional();

const optionalEmail = z
  .string()
  .trim()
  .refine(
    (val) => val === "" || z.string().email().safeParse(val).success,
    "Please enter a valid email address"
  )
  .optional();

const optionalDate = z
  .union([z.string(), z.null()])
  .optional()
  .transform((val) => {
    if (!val) return null;
    const parsed = new Date(val);
    return Number.isNaN(parsed.getTime()) ? "INVALID" : parsed;
  })
  .refine((val) => val !== "INVALID", "Please enter a valid date");

export const createApplicationSchema = z.object({
  company: z.string().trim().min(1, "Company name is required").max(100),
  role: z.string().trim().min(2, "Role title is required").max(120),
  location: z.string().trim().max(80).default("Remote"),
  type: z.enum(APPLICATION_TYPES).default("internship"),
  status: z.enum(APPLICATION_STATUSES).default("applied"),
  priority: z.enum(APPLICATION_PRIORITIES).default("medium"),
  salary: z.string().trim().max(60).optional(),
  jobUrl: optionalUrl,
  appliedDate: optionalDate,
  followUpDate: optionalDate,
  contactName: z.string().trim().max(80).optional(),
  contactEmail: optionalEmail,
  initialNote: z.string().trim().max(1000).optional(),
});

export const updateApplicationSchema = createApplicationSchema
  .omit({ initialNote: true })
  .partial();

export const addNoteSchema = z.object({
  text: z.string().trim().min(2, "Note cannot be empty").max(1000),
});
