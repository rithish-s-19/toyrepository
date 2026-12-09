import mongoose from "mongoose";

const workspaceActivitySchema = new mongoose.Schema(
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
    action: {
      type: String,
      enum: ["created", "updated", "deleted"],
      required: true
    },
    entity: {
      type: String,
      enum: ["toy", "task", "order"],
      required: true
    },
    entityId: {
      type: String,
      required: true
    },
    summary: {
      type: String,
      required: true,
      maxlength: 200
    }
  },
  { timestamps: true }
);

export default mongoose.model("WorkspaceActivity", workspaceActivitySchema);
