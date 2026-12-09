import WorkspaceActivity from "../models/WorkspaceActivity.js";
import WorkspaceMessage from "../models/WorkspaceMessage.js";

async function getWorkspaceSnapshot(req, res, next) {
  try {
    const parsedLimit = Number.parseInt(req.query.limit, 10);
    const limit = Number.isInteger(parsedLimit) && parsedLimit > 0
      ? Math.min(parsedLimit, 100)
      : 50;
    const [activity, messages] = await Promise.all([
      WorkspaceActivity.find().sort({ createdAt: -1 }).limit(limit).lean(),
      WorkspaceMessage.find().sort({ createdAt: -1 }).limit(limit).lean()
    ]);

    res.json({
      success: true,
      data: {
        activity: activity.map((item) => ({ ...item, id: item._id.toString() })),
        messages: messages.map((item) => ({ ...item, id: item._id.toString() }))
      }
    });
  } catch (error) {
    next(error);
  }
}

export { getWorkspaceSnapshot };
