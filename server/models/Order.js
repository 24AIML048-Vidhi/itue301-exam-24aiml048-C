import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: [true, "Customer is required"]
    },
    restaurantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Restaurant",
      required: [true, "Restaurant is required"]
    },
    items: {
      type: [mongoose.Schema.Types.Mixed],
      required: [true, "Order items are required"],
      validate: {
        validator: (value) => Array.isArray(value) && value.length > 0,
        message: "At least one order item is required"
      }
    },
    totalAmount: {
      type: Number,
      required: [true, "Total amount is required"],
      min: [0, "Total amount cannot be negative"]
    },
    status: {
      type: String,
      enum: {
        values: ["pending", "preparing", "out-for-delivery", "delivered", "cancelled"],
        message: "Invalid order status"
      },
      default: "pending"
    }
  },
  { timestamps: true, collection: "Order" }
);

export default mongoose.model("Order", orderSchema);
