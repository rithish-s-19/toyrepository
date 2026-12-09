import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { disconnectUser } from "../realtime.js";
import logger from "../utils/logger.js";

function createToken(user) {
  if (!process.env.JWT_SECRET) {
    const error = new Error("JWT_SECRET is not configured on the server.");
    error.statusCode = 503;
    throw error;
  }

  return jwt.sign(
    { id: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );
}

function setAuthCookie(res, token) {
  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    maxAge: 24 * 60 * 60 * 1000
  });
}

async function registerUser(req, res, next) {
  try {
    const { name, email, password, role = "customer" } = req.body;
    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and password are required."
      });
    }
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters."
      });
    }

    const normalizedRole = typeof role === "string" ? role.trim().toLowerCase() : "customer";
    if (normalizedRole === "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin account cannot be registered. Only one admin is allowed."
      });
    }
    if (!["customer", "producer"].includes(normalizedRole)) {
      return res.status(400).json({
        success: false,
        message: "Role must be either 'customer' or 'producer'."
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ success: false, message: "Email is already registered." });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      role: normalizedRole
    });

    logger.info(`${user.role} registered`, {
      actorId: user._id.toString(),
      actorName: user.name,
      actorRole: user.role
    });
    res.status(201).json({
      success: true,
      message: "Registration successful. Please log in.",
      data: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (error) {
    next(error);
  }
}

async function loginUser(req, res, next) {
  try {
    const { email, password } = req.body;
    if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required." });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
    if (!user) {
      logger.warn("user login failed", { reason: "invalid_credentials" });
      return res.status(401).json({ success: false, message: "Invalid email or password." });
    }

    const passwordMatches = await bcrypt.compare(password, user.password);
    if (!passwordMatches) {
      logger.warn("user login failed", { reason: "invalid_credentials" });
      return res.status(401).json({ success: false, message: "Invalid email or password." });
    }

    if (user.role === "student") {
      user.role = "customer";
      await user.save();
    }

    const token = createToken(user);
    setAuthCookie(res, token);
    logger.info(`${user.role} logged in`, {
      actorId: user._id.toString(),
      actorName: user.name,
      actorRole: user.role
    });

    res.json({
      success: true,
      message: "Login successful.",
      data: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (error) {
    next(error);
  }
}

async function getProfile(req, res) {
  res.json({
    success: true,
    data: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      imageUrl: req.user.imageUrl
    }
  });
}

function logoutUser(req, res) {
  disconnectUser(req.user._id);
  logger.info(`${req.user.role} logged out`, {
    actorId: req.user._id.toString(),
    actorName: req.user.name,
    actorRole: req.user.role
  });
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax"
  });
  res.json({ success: true, message: "Logged out successfully." });
}

async function createUser(req, res, next) {
  try {
    const input = { ...req.body };
    if (input.role === "admin") {
      const existingAdmin = await User.findOne({ role: "admin" });
      if (existingAdmin) {
        return res.status(409).json({
          success: false,
          message: "Only one admin account is allowed."
        });
      }
    }
    if (typeof input.password !== "string" || !input.password) {
      return res.status(400).json({ success: false, message: "Password is required." });
    }
    if (input.password.length < 6) {
      return res.status(400).json({ success: false, message: "Password must be at least 6 characters." });
    }
    input.password = await bcrypt.hash(input.password, 12);
    const user = await User.create(input);
    res.status(201).json({
      success: true,
      data: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (error) {
    next(error);
  }
}

async function getUsers(req, res, next) {
  try {
    const users = await User.find();
    res.json({ success: true, count: users.length, data: users });
  } catch (error) {
    next(error);
  }
}

async function getUser(req, res, next) {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
}

async function updateUser(req, res, next) {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, {
      returnDocument: "after",
      runValidators: true
    });
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
}

async function deleteUser(req, res, next) {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }
    res.json({ success: true, message: "User deleted successfully." });
  } catch (error) {
    next(error);
  }
}

export {
  createUser,
  getUsers,
  getUser,
  updateUser,
  deleteUser,
  registerUser,
  loginUser,
  getProfile,
  logoutUser
};
