import WorkspaceActivity from "../models/WorkspaceActivity.js";
import { publishActivity } from "../realtime.js";

async function recordWorkspaceActivity({ actor, action, entity, entityId, summary }) {
  const activity = await WorkspaceActivity.create({
    actorId: actor._id,
    actorName: actor.name,
    action,
    entity,
    entityId: entityId.toString(),
    summary
  });
  publishActivity(activity);
}

export default recordWorkspaceActivity;
