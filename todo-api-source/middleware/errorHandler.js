const { ValidationError } = require('sequelize');

// Central error-handling middleware. Any error passed to next(err) anywhere
// in the app (including from asyncHandler-wrapped routes, JSON parsing
// failures, or an unexpected DB drop) is funneled here so the client always
// receives a clean, predictable JSON error instead of a leaked stack trace.
function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  console.error(`[error] ${req.method} ${req.originalUrl} ->`, err.message);

  // Sequelize validation errors (e.g. from model-level `validate` rules)
  if (err instanceof ValidationError) {
    return res.status(400).json({
      error: 'Validation failed',
      details: err.errors.map((e) => e.message),
    });
  }

  // Malformed JSON body caught by express.json()
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Malformed JSON in request body' });
  }

  const statusCode = err.statusCode && Number.isInteger(err.statusCode) ? err.statusCode : 500;

  const payload = {
    error: statusCode === 500 ? 'Internal Server Error' : err.message,
  };

  // Never leak stack traces or raw DB error details to the client.
  res.status(statusCode).json(payload);
}

module.exports = errorHandler;
