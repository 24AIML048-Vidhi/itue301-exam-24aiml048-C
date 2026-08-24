export function errorHandler(err, req, res, next) {
  console.error(err.message);
  const status = err.status || (err.name === "ValidationError" ? 400 : 500);
  res.status(status).json({
    success: false,
    error: status === 500 ? "Internal server error" : err.message
  });
}
