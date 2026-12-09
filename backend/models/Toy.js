import mongoose from "mongoose";

const toySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Toy name is required."],
      trim: true,
      minlength: [2, "Toy name must be at least 2 characters."],
      maxlength: [60, "Toy name must be 60 characters or fewer."]
    },
    emoji: {
      type: String,
      trim: true,
      minlength: [1, "Emoji cannot be empty."],
      maxlength: [8, "Emoji must be 8 characters or fewer."],
      default: "🧸"
    },
    description: {
      type: String,
      trim: true,
      maxlength: [300, "Description must be 300 characters or fewer."],
      default: "Crafted for joyful, safe, and imaginative playtime."
    },
    price: {
      type: Number,
      min: [0, "Price cannot be negative."],
      default: 499
    },
    category: {
      type: String,
      trim: true,
      maxlength: [40, "Category must be 40 characters or fewer."],
      default: "General"
    },
    stock: {
      type: Number,
      min: [0, "Stock cannot be negative."],
      default: 25
    },
    soldCount: {
      type: Number,
      min: 0,
      default: 0
    },
    sold: {
      type: String,
      default: "0 sold"
    },
    producer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    producerName: {
      type: String,
      trim: true,
      default: "ToyJoy Studio"
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

export default mongoose.model("Toy", toySchema);
