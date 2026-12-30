import { Router } from "express";
import {
  addNote,
  createApplication,
  deleteApplication,
  deleteNote,
  getApplication,
  getSummary,
  listApplications,
  updateApplication,
} from "../controllers/applicationController.js";

const router = Router();

router.get("/summary", getSummary);
router.route("/").get(listApplications).post(createApplication);
router.route("/:id").get(getApplication).patch(updateApplication).delete(deleteApplication);
router.post("/:id/notes", addNote);
router.delete("/:id/notes/:noteId", deleteNote);

export default router;
