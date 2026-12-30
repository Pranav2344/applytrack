import { Application, APPLICATION_STATUSES } from "../models/Application.js";
import {
  addNoteSchema,
  createApplicationSchema,
  updateApplicationSchema,
} from "../validators/applicationSchemas.js";

function httpError(message, statusCode) {
  const err = new Error(message);
  err.statusCode = statusCode;
  err.isOperational = true;
  return err;
}

export async function getSummary(_req, res, next) {
  try {
    const applications = await Application.find().sort({ followUpDate: 1 }).lean();

    const byStatus = Object.fromEntries(
      APPLICATION_STATUSES.map((status) => [
        status,
        applications.filter((app) => app.status === status).length,
      ])
    );

    const now = new Date();
    const sevenDaysLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    const upcomingFollowUps = applications
      .filter(
        (app) =>
          app.followUpDate &&
          app.status !== "rejected" &&
          app.status !== "offer" &&
          new Date(app.followUpDate) <= sevenDaysLater
      )
      .slice(0, 6);

    const total = applications.length;
    const activePipeline = byStatus.assessment + byStatus.interview;
    const appliedOrBeyond =
      total - byStatus.saved;
    const responded =
      byStatus.assessment + byStatus.interview + byStatus.offer + byStatus.rejected;
    const responseRate =
      appliedOrBeyond > 0 ? Math.round((responded / appliedOrBeyond) * 100) : 0;

    res.json({
      data: {
        total,
        activePipeline,
        offers: byStatus.offer,
        dueFollowUps: upcomingFollowUps.length,
        responseRate,
        byStatus,
        upcomingFollowUps,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function listApplications(req, res, next) {
  try {
    const { search, status, type, priority, sort = "newest" } = req.query;
    const filter = {};

    if (status && status !== "all") filter.status = status;
    if (type && type !== "all") filter.type = type;
    if (priority && priority !== "all") filter.priority = priority;

    if (search && String(search).trim()) {
      const escaped = String(search)
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { company: { $regex: escaped, $options: "i" } },
        { role: { $regex: escaped, $options: "i" } },
        { location: { $regex: escaped, $options: "i" } },
      ];
    }

    const sortMap = {
      newest: { updatedAt: -1 },
      oldest: { createdAt: 1 },
      followup: { followUpDate: 1, updatedAt: -1 },
      company: { company: 1 },
    };

    const applications = await Application.find(filter).sort(
      sortMap[sort] || sortMap.newest
    );

    res.json({ data: applications });
  } catch (err) {
    next(err);
  }
}

export async function getApplication(req, res, next) {
  try {
    const app = await Application.findById(req.params.id);
    if (!app) {
      throw httpError("Application not found", 404);
    }
    res.json({ data: app });
  } catch (err) {
    next(err);
  }
}

export async function createApplication(req, res, next) {
  try {
    const parsed = createApplicationSchema.parse(req.body);
    const { initialNote, ...fields } = parsed;

    const application = await Application.create({
      ...fields,
      appliedDate:
        fields.appliedDate !== undefined
          ? fields.appliedDate
          : fields.status === "saved"
            ? null
            : new Date(),
      notes: initialNote ? [{ text: initialNote }] : [],
    });

    res.status(201).json({ data: application });
  } catch (err) {
    next(err);
  }
}

export async function updateApplication(req, res, next) {
  try {
    const parsed = updateApplicationSchema.parse(req.body);
    const application = await Application.findByIdAndUpdate(req.params.id, parsed, {
      new: true,
      runValidators: true,
    });

    if (!application) {
      throw httpError("Application not found", 404);
    }

    res.json({ data: application });
  } catch (err) {
    next(err);
  }
}

export async function deleteApplication(req, res, next) {
  try {
    const application = await Application.findByIdAndDelete(req.params.id);
    if (!application) {
      throw httpError("Application not found", 404);
    }
    res.json({ message: "Application deleted", id: application._id });
  } catch (err) {
    next(err);
  }
}

export async function addNote(req, res, next) {
  try {
    const parsed = addNoteSchema.parse(req.body);
    const application = await Application.findById(req.params.id);
    if (!application) {
      throw httpError("Application not found", 404);
    }

    application.notes.push({ text: parsed.text });
    await application.save();

    res.status(201).json({ data: application });
  } catch (err) {
    next(err);
  }
}

export async function deleteNote(req, res, next) {
  try {
    const application = await Application.findById(req.params.id);
    if (!application) {
      throw httpError("Application not found", 404);
    }

    const note = application.notes.id(req.params.noteId);
    if (!note) {
      throw httpError("Note not found", 404);
    }

    note.deleteOne();
    await application.save();

    res.json({ data: application });
  } catch (err) {
    next(err);
  }
}
