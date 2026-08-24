export function authGuard(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");
  const expected = process.env.DEMO_TOKEN || "quickbite-demo-token";

  if (scheme !== "Bearer" || !token || token !== expected) {
    return res.status(401).json({ success: false, error: "Missing or invalid Bearer token" });
  }

  req.customerId = req.headers["x-customer-id"] || null;
  next();
}
