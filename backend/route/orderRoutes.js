import express from "express";
import { createOrder, getOrders, updateOrderStatus } from "../controller/orderController.js";
import authenticate from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";
import sanitizeBody from "../middleware/validateSchema.js";

const router = express.Router();

router.route("/")
  .get(authenticate, authorize("admin", "producer", "customer"), getOrders)
  .post(authenticate, authorize("admin", "customer"), sanitizeBody(["items", "shippingAddress"]), createOrder);

router.patch(
  "/:id/status",
  authenticate,
  authorize("admin", "producer"),
  sanitizeBody(["status"]),
  updateOrderStatus
);

export default router;
