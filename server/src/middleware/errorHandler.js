// Centralized error handler. Controllers can throw an object shaped like
// { status, message } (via the HttpError helper below) for expected error
// cases; anything else is treated as an unexpected 500.

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function notFoundHandler(req, res) {
  res.status(404).json({ error: `No route: ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  if (status >= 500) {
    console.error(err);
  }
  res.status(status).json({
    error: err.message || 'Something went wrong on the server.',
  });
}

// Wraps an async route handler so a rejected promise (including a thrown
// HttpError) is forwarded to Express's error handler instead of crashing
// the process or hanging the request.
function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = { HttpError, notFoundHandler, errorHandler, asyncHandler };
