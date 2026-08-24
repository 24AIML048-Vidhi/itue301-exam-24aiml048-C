import Restaurant from "../models/Restaurant.js";

export async function getRestaurants(req, res, next) {
  try {
    const restaurants = await Restaurant.find().sort({ name: 1 });
    res.status(200).json({ success: true, restaurants });
  } catch (err) { next(err); }
}
