import { rateLimit } from "express-rate-limit";

const aiRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many assistant requests. Please try again in a minute."
  }
});

export default aiRateLimiter;
