import Toy from "../models/Toy.js";
import recordWorkspaceActivity from "../services/workspaceActivity.js";

async function getToys(req, res, next) {
  try {
    const filter = {};
    if (req.query.category && req.query.category !== "All") {
      filter.category = req.query.category;
    }
    if (req.query.search && typeof req.query.search === "string") {
      filter.name = { $regex: req.query.search.trim(), $options: "i" };
    }
    if (req.query.mine === "true" && req.user?.role === "producer") {
      filter.producer = req.user._id;
    }

    const toys = await Toy.find(filter).sort({ createdAt: -1 });
    res.json({
      success: true,
      count: toys.length,
      data: toys
    });
  } catch (error) {
    next(error);
  }
}

async function getToy(req, res, next) {
  try {
    const toy = await Toy.findById(req.params.id);
    if (!toy) {
      return res.status(404).json({ success: false, message: "Toy not found." });
    }
    res.json({ success: true, data: toy });
  } catch (error) {
    next(error);
  }
}

async function createToy(req, res, next) {
  try {
    const toy = await Toy.create({
      ...req.body,
      producer: req.user._id,
      producerName: req.user.name
    });
    await recordWorkspaceActivity({
      actor: req.user,
      action: "created",
      entity: "toy",
      entityId: toy._id,
      summary: `${req.user.name} (${req.user.role}) listed ${toy.name} for ₹${toy.price}`
    });
    res.status(201).json({
      success: true,
      message: "Toy created successfully.",
      data: toy
    });
  } catch (error) {
    next(error);
  }
}

async function updateToy(req, res, next) {
  try {
    const existingToy = await Toy.findById(req.params.id);
    if (!existingToy) {
      return res.status(404).json({ success: false, message: "Toy not found." });
    }

    if (
      req.user.role === "producer" &&
      existingToy.producer?.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only edit toys that you listed."
      });
    }

    const toy = await Toy.findByIdAndUpdate(req.params.id, req.body, {
      returnDocument: "after",
      runValidators: true
    });

    await recordWorkspaceActivity({
      actor: req.user,
      action: "updated",
      entity: "toy",
      entityId: toy._id,
      summary: `${req.user.name} updated ${toy.name}`
    });
    res.json({ success: true, message: "Toy updated successfully.", data: toy });
  } catch (error) {
    next(error);
  }
}

async function deleteToy(req, res, next) {
  try {
    const existingToy = await Toy.findById(req.params.id);
    if (!existingToy) {
      return res.status(404).json({ success: false, message: "Toy not found." });
    }

    if (
      req.user.role === "producer" &&
      existingToy.producer?.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only delete toys that you listed."
      });
    }

    await Toy.findByIdAndDelete(req.params.id);
    await recordWorkspaceActivity({
      actor: req.user,
      action: "deleted",
      entity: "toy",
      entityId: existingToy._id,
      summary: `${req.user.name} removed ${existingToy.name} from the toy catalog`
    });
    res.json({ success: true, message: "Toy deleted successfully." });
  } catch (error) {
    next(error);
  }
}

export { getToys, getToy, createToy, updateToy, deleteToy };
