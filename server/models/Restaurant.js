import mongoose from "mongoose";

const restaurantSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Restaurant name is required"], minlength: [2, "Name must be at least 2 characters"] },
    cuisine: { type: String, required: [true, "Cuisine is required"], minlength: [2, "Cuisine must be at least 2 characters"] },
    rating: { type: Number, min: [0, "Rating cannot be negative"], max: [5, "Rating cannot exceed 5"] },
    isOpen: { type: Boolean, default: true }
  },
  { timestamps: true, collection: "Restaurant" }
);

export default mongoose.model("Restaurant", restaurantSchema);
