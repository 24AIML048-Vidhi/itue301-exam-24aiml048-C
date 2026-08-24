import Customer from "../models/Customer.js";

export async function login(req, res, next) {
  try {
    const { email, name = "QuickBite Customer", phone = "0000000000", address = "Not provided" } = req.body;
    if (!email) return res.status(400).json({ success: false, error: "email is required" });

    let customer = await Customer.findOne({ email });
    if (!customer) {
      customer = await Customer.create({ name, email, phone, address });
    }

    const token = process.env.DEMO_TOKEN || "quickbite-demo-token";
    res.status(200).json({ success: true, customer, token });
  } catch (err) { next(err); }
}
