import jwt from "jsonwebtoken";
import User from "../models/User.js";

async function authenticate(req, res, next) {
  try {
    const token = req.cookies?.token;
    if (!token) {
      return res.status(401).json({ success: false, message: "Authentication required." });
    }
    if (!process.env.JWT_SECRET) {
      const error = new Error("JWT_SECRET is not configured on the server.");
      error.statusCode = 503;
      throw error;
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ success: false, message: "User account no longer exists." });
    }

    if (user.role === "student") {
      user.role = "customer";
      await user.save();
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return res.status(401).json({ success: false, message: "Session expired. Please log in again." });
    }
    next(error);
  }
}

export default authenticate;
