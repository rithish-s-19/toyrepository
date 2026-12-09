import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import request from "supertest";
import mongoose from "mongoose";
import app from "../app.js";
import connectDB from "../config/db.js";
import seedAdmin from "../config/seedAdmin.js";
import User from "../models/User.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, "..", ".env") });

describe("Auth & Role Access Routes", () => {
  const ts = Date.now();
  const producerEmail = `jest_producer_${ts}@test.com`;
  const customerEmail = `jest_customer_${ts}@test.com`;
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@toyjoy.com").trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "admin123";

  let producerCookie = "";
  let customerCookie = "";
  let adminCookie = "";

  beforeAll(async () => {
    await connectDB();
    await seedAdmin();
  });

  afterAll(async () => {
    await User.deleteMany({ email: { $in: [producerEmail, customerEmail] } });
    await mongoose.disconnect();
  });

  test("GET /api/health returns 200 ok", async () => {
    const res = await request(app).get("/api/health");
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe("ok");
  });

  test("seedAdmin enforces exactly one admin account", async () => {
    await seedAdmin();
    const adminCount = await User.countDocuments({ role: "admin" });
    expect(adminCount).toBe(1);
  });

  test("POST /api/users/register rejects admin role registration", async () => {
    const res = await request(app)
      .post("/api/users/register")
      .send({
        name: "Fake Admin",
        email: `fake_admin_${ts}@test.com`,
        password: "password123",
        role: "admin"
      });

    expect(res.statusCode).toBe(403);
    expect(res.body.success).toBe(false);
  });

  test("POST /api/users/register registers producer and customer accounts", async () => {
    const prodRes = await request(app)
      .post("/api/users/register")
      .send({
        name: "Jest Producer",
        email: producerEmail,
        password: "password123",
        role: "producer"
      });
    expect(prodRes.statusCode).toBe(201);
    expect(prodRes.body.data.role).toBe("producer");

    const custRes = await request(app)
      .post("/api/users/register")
      .send({
        name: "Jest Customer",
        email: customerEmail,
        password: "password123",
        role: "customer"
      });
    expect(custRes.statusCode).toBe(201);
    expect(custRes.body.data.role).toBe("customer");
  });

  test("POST /api/users/register rejects duplicate email", async () => {
    const res = await request(app)
      .post("/api/users/register")
      .send({
        name: "Duplicate",
        email: customerEmail,
        password: "password123",
        role: "customer"
      });
    expect(res.statusCode).toBe(409);
  });

  test("POST /api/users/login authenticates admin, producer, and customer", async () => {
    const adminRes = await request(app)
      .post("/api/users/login")
      .send({ email: adminEmail, password: adminPassword });
    expect(adminRes.statusCode).toBe(200);
    expect(adminRes.body.data.role).toBe("admin");
    adminCookie = adminRes.headers["set-cookie"][0].split(";")[0];

    const prodRes = await request(app)
      .post("/api/users/login")
      .send({ email: producerEmail, password: "password123" });
    expect(prodRes.statusCode).toBe(200);
    expect(prodRes.body.data.role).toBe("producer");
    producerCookie = prodRes.headers["set-cookie"][0].split(";")[0];

    const custRes = await request(app)
      .post("/api/users/login")
      .send({ email: customerEmail, password: "password123" });
    expect(custRes.statusCode).toBe(200);
    expect(custRes.body.data.role).toBe("customer");
    customerCookie = custRes.headers["set-cookie"][0].split(";")[0];
  });

  test("POST /api/users/login rejects wrong password", async () => {
    const res = await request(app)
      .post("/api/users/login")
      .send({ email: customerEmail, password: "wrongpassword" });
    expect(res.statusCode).toBe(401);
  });

  test("GET /api/users/profile requires authentication", async () => {
    const unauth = await request(app).get("/api/users/profile");
    expect(unauth.statusCode).toBe(401);

    const auth = await request(app)
      .get("/api/users/profile")
      .set("Cookie", producerCookie);
    expect(auth.statusCode).toBe(200);
    expect(auth.body.data.email).toBe(producerEmail);
  });

  test("GET /api/users is restricted to admin only", async () => {
    const custTry = await request(app)
      .get("/api/users")
      .set("Cookie", customerCookie);
    expect(custTry.statusCode).toBe(403);

    const adminTry = await request(app)
      .get("/api/users")
      .set("Cookie", adminCookie);
    expect(adminTry.statusCode).toBe(200);
    expect(Array.isArray(adminTry.body.data)).toBe(true);
  });

  test("POST /api/users/logout clears session", async () => {
    const res = await request(app)
      .post("/api/users/logout")
      .set("Cookie", customerCookie);
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
  });
});
