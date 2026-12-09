import Order from "../models/Order.js";
import Toy from "../models/Toy.js";
import recordWorkspaceActivity from "../services/workspaceActivity.js";

async function createOrder(req, res, next) {
  try {
    const { items, shippingAddress } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please add at least one toy to your order."
      });
    }

    const orderItems = [];
    let totalAmount = 0;

    for (const entry of items) {
      const toyId = entry.toyId || entry.id;
      const quantity = Number(entry.quantity) || 1;
      if (quantity < 1) {
        return res.status(400).json({
          success: false,
          message: "Item quantity must be at least 1."
        });
      }

      const toy = await Toy.findById(toyId);
      if (!toy) {
        return res.status(404).json({
          success: false,
          message: `Toy with ID '${toyId}' was not found.`
        });
      }

      if (typeof toy.stock === "number" && toy.stock < quantity) {
        return res.status(400).json({
          success: false,
          message: `Only ${toy.stock} left in stock for '${toy.name}'.`
        });
      }

      const unitPrice = typeof toy.price === "number" ? toy.price : 499;
      totalAmount += unitPrice * quantity;

      orderItems.push({
        toy: toy._id,
        name: toy.name,
        emoji: toy.emoji,
        price: unitPrice,
        quantity,
        producer: toy.producer || null,
        producerName: toy.producerName || "ToyJoy Studio"
      });
    }

    // Decrement stock and increment sold count
    for (const item of orderItems) {
      const toy = await Toy.findById(item.toy);
      if (toy) {
        const nextStock = Math.max(0, (toy.stock ?? 25) - item.quantity);
        const nextSoldCount = (toy.soldCount ?? 0) + item.quantity;
        toy.stock = nextStock;
        toy.soldCount = nextSoldCount;
        toy.sold = `${nextSoldCount} sold`;
        await toy.save();
      }
    }

    const order = await Order.create({
      customer: req.user._id,
      customerName: req.user.name,
      customerEmail: req.user.email,
      items: orderItems,
      totalAmount,
      shippingAddress: typeof shippingAddress === "string" && shippingAddress.trim()
        ? shippingAddress.trim()
        : "Standard Delivery",
      status: "Processing"
    });

    await recordWorkspaceActivity({
      actor: req.user,
      action: "created",
      entity: "order",
      entityId: order._id,
      summary: `${req.user.name} placed an order for ₹${totalAmount}`
    });

    res.status(201).json({
      success: true,
      message: "Order placed successfully.",
      data: order
    });
  } catch (error) {
    next(error);
  }
}

async function getOrders(req, res, next) {
  try {
    let filter = {};
    if (req.user.role === "customer") {
      filter = { customer: req.user._id };
    } else if (req.user.role === "producer") {
      filter = { "items.producer": req.user._id };
    }

    const orders = await Order.find(filter).sort({ createdAt: -1 });
    res.json({
      success: true,
      count: orders.length,
      data: orders
    });
  } catch (error) {
    next(error);
  }
}

async function updateOrderStatus(req, res, next) {
  try {
    const { status } = req.body;
    const allowedStatuses = ["Processing", "Shipped", "Delivered", "Cancelled"];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status."
      });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found." });
    }

    if (req.user.role === "producer") {
      const hasProducerItem = order.items.some(
        (item) => item.producer?.toString() === req.user._id.toString()
      );
      if (!hasProducerItem) {
        return res.status(403).json({
          success: false,
          message: "You can only update orders containing your toys."
        });
      }
    }

    order.status = status;
    await order.save();

    await recordWorkspaceActivity({
      actor: req.user,
      action: "updated",
      entity: "order",
      entityId: order._id,
      summary: `${req.user.name} marked order #${order._id.toString().slice(-6)} as ${status}`
    });

    res.json({
      success: true,
      message: "Order status updated.",
      data: order
    });
  } catch (error) {
    next(error);
  }
}

export { createOrder, getOrders, updateOrderStatus };
