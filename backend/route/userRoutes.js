import express from "express";
import {
  createUser,
  getUsers,
  getUser,
  updateUser,
  deleteUser,
  registerUser,
  loginUser,
  getProfile,
  logoutUser
} from "../controller/userController.js";
import sanitizeBody from "../middleware/validateSchema.js";
import authenticate from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";

const router = express.Router();

router.route("/")
  .get(authenticate, authorize("admin"), getUsers)
  .post(authenticate, authorize("admin"), sanitizeBody(["name", "email", "password", "role"]), createUser);

router.post("/register", sanitizeBody(["name", "email", "password", "role"]), registerUser);
router.post("/login", sanitizeBody(["email", "password"]), loginUser);
router.post("/logout", authenticate, logoutUser);
router.get("/profile", authenticate, getProfile);

router.route("/:id")
  .get(authenticate, authorize("admin"), getUser)
  .put(authenticate, authorize("admin"), sanitizeBody(["name", "email"]), updateUser)
  .patch(authenticate, authorize("admin"), sanitizeBody(["name", "email"]), updateUser)
  .delete(authenticate, authorize("admin"), deleteUser);

export default router;
