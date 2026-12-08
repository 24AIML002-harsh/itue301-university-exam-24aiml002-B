export function fail(status, message) {
  throw Object.assign(new Error(message), { status });
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error.name === 'ValidationError') {
    return res.status(400).json({ success: false, message: 'Validation failed.', errors: Object.values(error.errors).map(e => e.message) });
  }
  if (error.code === 11000) {
    const message = error.keyPattern?.email ? 'Email already registered.' : 'Booking conflicts with an existing record.';
    return res.status(409).json({ success: false, message });
  }
  if (error.name === 'CastError') return res.status(400).json({ success: false, message: 'Invalid identifier or field value.' });
  const status = error.status || 500;
  res.status(status).json({ success: false, message: status >= 500 ? 'Internal server error.' : error.message });
}
