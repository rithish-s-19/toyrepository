import logger from "../utils/logger.js";

function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  let statusCode = err.statusCode || err.status || 500;
  let message = err.message;

  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((validationError) => validationError.message)
      .join(", ");
  } else if (err.name === "CastError" || err.type === "entity.parse.failed") {
    statusCode = 400;
  } else if (err.code === 11000) {
    statusCode = 409;
    message = "A record with that value already exists.";
  }

  if (!Number.isInteger(statusCode) || statusCode < 400 || statusCode > 599) {
    statusCode = 500;
  }

  logger.error("http.request.failed", {
    method: req.method,
    path: req.path,
    statusCode,
    error: err.message,
    ...(req.user && {
      actorId: req.user._id.toString(),
      actorName: req.user.name
    })
  });
  res.status(statusCode).json({
    success: false,
    message: statusCode >= 500 ? "Internal Server Error" : message
  });
}

export default errorHandler;
