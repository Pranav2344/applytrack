import mongoose from "mongoose";

export const APPLICATION_TYPES = ["internship", "full-time", "contract"];
export const APPLICATION_STATUSES = [
  "saved",
  "applied",
  "assessment",
  "interview",
  "offer",
  "rejected",
];
export const APPLICATION_PRIORITIES = ["low", "medium", "high"];

const noteSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: [true, "Note text is required"],
      trim: true,
      maxlength: 1000,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

const applicationSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: [true, "Company name is required"],
      trim: true,
      maxlength: 100,
    },
    role: {
      type: String,
      required: [true, "Role title is required"],
      trim: true,
      maxlength: 120,
    },
    location: {
      type: String,
      trim: true,
      default: "Remote",
      maxlength: 80,
    },
    type: {
      type: String,
      enum: APPLICATION_TYPES,
      default: "internship",
    },
    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      default: "applied",
      index: true,
    },
    priority: {
      type: String,
      enum: APPLICATION_PRIORITIES,
      default: "medium",
    },
    salary: {
      type: String,
      trim: true,
      default: "",
      maxlength: 60,
    },
    jobUrl: {
      type: String,
      trim: true,
      default: "",
    },
    appliedDate: {
      type: Date,
      default: Date.now,
    },
    followUpDate: {
      type: Date,
      default: null,
      index: true,
    },
    contactName: {
      type: String,
      trim: true,
      default: "",
      maxlength: 80,
    },
    contactEmail: {
      type: String,
      trim: true,
      default: "",
      maxlength: 120,
    },
    notes: {
      type: [noteSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

applicationSchema.index({ company: 1, role: 1 });
applicationSchema.index({ status: 1, followUpDate: 1 });

export const Application = mongoose.model("Application", applicationSchema);
