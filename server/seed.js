import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import Restaurant from "./models/Restaurant.js";

await connectDB();
await Restaurant.deleteMany({});
await Restaurant.insertMany([
  { name: "Spice Hub", cuisine: "Indian", rating: 4.5, isOpen: true },
  { name: "Pizza Palace", cuisine: "Italian", rating: 4.2, isOpen: false },
  { name: "Burger House", cuisine: "Fast Food", rating: 4.0, isOpen: true }
]);
console.log("Restaurants seeded");
await mongoose.disconnect();
