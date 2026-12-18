function errorHandler(error, _req, res, _next) {
  const statusCode = error.statusCode || error.status || 500;

  if (statusCode >= 500) {
    console.error(error);
  }

  res.status(statusCode).json({
    message: statusCode >= 500 ? 'An unexpected server error occurred.' : error.message,
    ...(error.details ? { errors: error.details } : {}),
  });
}

export default errorHandler;
