function sanitizeBody(allowedFields) {
  const allowed = new Set(allowedFields);

  return function bodySanitizer(req, res, next) {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      const error = new Error("Request body must be a JSON object.");
      error.statusCode = 400;
      return next(error);
    }

    if (Object.keys(req.body).some((field) => !allowed.has(field))) {
      const error = new Error("Request contains unsupported fields.");
      error.statusCode = 400;
      return next(error);
    }

    const sanitizedBody = {};
    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        sanitizedBody[field] = req.body[field];
      }
    }

    if (Object.keys(sanitizedBody).length === 0) {
      const error = new Error("Request body must include at least one supported field.");
      error.statusCode = 400;
      return next(error);
    }

    req.body = sanitizedBody;
    next();
  };
}

export default sanitizeBody;