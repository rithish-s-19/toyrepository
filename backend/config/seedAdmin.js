import bcrypt from "bcryptjs";
import User from "../models/User.js";
import logger from "../utils/logger.js";

/**
 * Ensures exactly one Admin account exists in the database on startup.
 */
async function seedAdmin() {
  // Migrate any legacy 'student' accounts to 'customer'
  await User.updateMany({ role: "student" }, { $set: { role: "customer" } });

  const existingAdmin = await User.findOne({ role: "admin" });
  if (existingAdmin) {
    return existingAdmin;
  }

  const adminEmail = (process.env.ADMIN_EMAIL || "admin@toyjoy.com").trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "admin123";
  const adminName = process.env.ADMIN_NAME || "ToyJoy Admin";

  const existingByEmail = await User.findOne({ email: adminEmail });
  if (existingByEmail) {
    existingByEmail.role = "admin";
    await existingByEmail.save();
    logger.info("admin.seeded.promoted", { email: adminEmail });
    return existingByEmail;
  }

  const hashedPassword = await bcrypt.hash(adminPassword, 12);
  const admin = await User.create({
    name: adminName,
    email: adminEmail,
    password: hashedPassword,
    role: "admin"
  });

  logger.info("admin.seeded.created", {
    actorId: admin._id.toString(),
    email: admin.email
  });
  console.log(`Single Admin account ready: ${adminEmail}`);
  return admin;
}

export default seedAdmin;
