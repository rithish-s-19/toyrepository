import express from "express";
import {
  createTask,
  getTasks,
  getTask,
  updateTask,
  deleteTask,
  attachTaskImage
} from "../controller/taskController.js";
import sanitizeBody from "../middleware/validateSchema.js";
import {
  taskAttachmentUpload,
  handleTaskAttachmentUploadError
} from "../middleware/uploadTaskAttachment.js";
import authenticate from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";

const router = express.Router();

router.route("/")
  .get(authenticate, authorize("admin"), getTasks)
  .post(authenticate, authorize("admin"), sanitizeBody(["title", "description", "completed", "user"]), createTask);
router.post(
  "/:id/attachment",
  authenticate,
  authorize("admin"),
  taskAttachmentUpload,
  handleTaskAttachmentUploadError,
  attachTaskImage
);
router.route("/:id")
  .get(authenticate, authorize("admin"), getTask)
  .put(authenticate, authorize("admin"), sanitizeBody(["title", "description", "completed", "user"]), updateTask)
  .patch(authenticate, authorize("admin"), sanitizeBody(["title", "description", "completed", "user"]), updateTask)
  .delete(authenticate, authorize("admin"), deleteTask);

export default router;
