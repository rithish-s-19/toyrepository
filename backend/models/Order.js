import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
  {
    toy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Toy",
      required: true
    },
    name: { type: String, required: true },
    emoji: { type: String, default: "🧸" },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    producer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    producerName: { type: String, default: "ToyJoy Studio" }
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    customerName: { type: String, required: true },
    customerEmail: { type: String, required: true },
    items: {
      type: [orderItemSchema],
      validate: {
        validator: (items) => Array.isArray(items) && items.length > 0,
        message: "Order must contain at least one item."
      }
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0
    },
    shippingAddress: {
      type: String,
      trim: true,
      default: "Standard Delivery"
    },
    status: {
      type: String,
      enum: ["Processing", "Shipped", "Delivered", "Cancelled"],
      default: "Processing"
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

export default mongoose.model("Order", orderSchema);
