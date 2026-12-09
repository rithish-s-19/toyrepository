import mongoose from "mongoose";

const workspaceMessageSchema = new mongoose.Schema(
  {
    actorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    actorName: {
      type: String,
      required: true,
      maxlength: 60
    },
    message: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 1000
    }
  },
  { timestamps: true }
);

export default mongoose.model("WorkspaceMessage", workspaceMessageSchema);
