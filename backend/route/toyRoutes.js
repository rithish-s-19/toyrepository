import express from "express";
import { getToys, getToy, createToy, updateToy, deleteToy } from "../controller/toyController.js";
import sanitizeBody from "../middleware/validateSchema.js";
import authenticate from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";

const router = express.Router();
const toyFields = ["name", "emoji", "description", "price", "category", "stock"];

router.route("/")
  .get(authenticate, authorize("admin", "producer", "customer"), getToys)
  .post(authenticate, authorize("admin", "producer"), sanitizeBody(toyFields), createToy);

router.route("/:id")
  .get(authenticate, authorize("admin", "producer", "customer"), getToy)
  .put(authenticate, authorize("admin", "producer"), sanitizeBody(toyFields), updateToy)
  .patch(authenticate, authorize("admin", "producer"), sanitizeBody(toyFields), updateToy)
  .delete(authenticate, authorize("admin", "producer"), deleteToy);

export default router;
