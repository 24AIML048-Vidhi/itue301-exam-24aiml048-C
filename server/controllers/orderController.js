import mongoose from "mongoose";
import Order from "../models/Order.js";

const statuses = ["pending", "preparing", "out-for-delivery", "delivered", "cancelled"];

function customerObjectId(req) {
  if (!req.customerId || !mongoose.isValidObjectId(req.customerId)) return null;
  return new mongoose.Types.ObjectId(req.customerId);
}

export async function createOrder(req, res, next) {
  try {
    const customerId = customerObjectId(req);
    if (!customerId) {
      return res.status(401).json({ success: false, error: "Valid customer authentication is required" });
    }

    const { restaurantId, items, totalAmount, status } = req.body;

    if (!restaurantId || !Array.isArray(items) || items.length === 0 || totalAmount === undefined) {
      return res.status(400).json({
        success: false,
        error: "restaurantId, items (non-empty array), and totalAmount are required"
      });
    }

    const order = new Order({
      customerId,
      restaurantId,
      items,
      totalAmount,
      ...(status !== undefined ? { status } : {})
    });

    const savedOrder = await order.save();

    res.status(201).json({ success: true, order: savedOrder });
  } catch (err) {
    if (err.name === "ValidationError" || err.name === "CastError") {
      return res.status(400).json({
        success: false,
        error: "Order validation failed",
        details: Object.values(err.errors || {}).map((item) => item.message)
      });
    }
    next(err);
  }
}

export async function getOrders(req, res, next) {
  try {
    const customerId = customerObjectId(req);
    if (!customerId) {
      return res.status(401).json({ success: false, error: "Valid customer authentication is required" });
    }

    const orders = await Order.find({ customerId })
      .populate("customerId", "name email")
      .populate("restaurantId", "name cuisine")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, orders });
  } catch (err) {
    next(err);
  }
}

export async function updateOrderStatus(req, res, next) {
  try {
    const customerId = customerObjectId(req);
    if (!customerId) {
      return res.status(401).json({ success: false, error: "Valid customer authentication is required" });
    }

    const { status } = req.body;
    if (!statuses.includes(status)) {
      return res.status(400).json({ success: false, error: "Invalid order status" });
    }

    const order = await Order.findOneAndUpdate(
      { _id: req.params.id, customerId },
      { status },
      { new: true, runValidators: true }
    )
      .populate("customerId", "name email")
      .populate("restaurantId", "name cuisine");

    if (!order) {
      return res.status(400).json({ success: false, error: "Order not found for this customer" });
    }

    res.status(200).json({ success: true, order });
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({ success: false, error: "Invalid order ID" });
    }
    next(err);
  }
}
