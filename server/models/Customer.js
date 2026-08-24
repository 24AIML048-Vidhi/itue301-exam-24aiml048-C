import mongoose from "mongoose";

const customerSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Customer name is required"], minlength: [2, "Name must be at least 2 characters"] },
    email: { type: String, required: [true, "Customer email is required"], unique: true, minlength: [5, "Email must be at least 5 characters"] },
    phone: { type: String },
    address: { type: String }
  },
  { timestamps: true, collection: "Customer" }
);

export default mongoose.model("Customer", customerSchema);
