import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import request from "supertest";
import mongoose from "mongoose";
import app from "../app.js";
import connectDB from "../config/db.js";
import User from "../models/User.js";
import Toy from "../models/Toy.js";
import Order from "../models/Order.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, "..", ".env") });

describe("Toys & Orders CRUD Routes", () => {
  const ts = Date.now();
  const producer1Email = `crud_prod1_${ts}@test.com`;
  const producer2Email = `crud_prod2_${ts}@test.com`;
  const customerEmail = `crud_cust_${ts}@test.com`;

  let producer1Cookie = "";
  let producer2Cookie = "";
  let customerCookie = "";
  let createdToyId = "";
  let createdOrderId = "";

  beforeAll(async () => {
    await connectDB();

    await Promise.all([
      request(app).post("/api/users/register").send({
        name: "Producer One",
        email: producer1Email,
        password: "password123",
        role: "producer"
      }),
      request(app).post("/api/users/register").send({
        name: "Producer Two",
        email: producer2Email,
        password: "password123",
        role: "producer"
      }),
      request(app).post("/api/users/register").send({
        name: "Customer One",
        email: customerEmail,
        password: "password123",
        role: "customer"
      })
    ]);

    const [p1, p2, c1] = await Promise.all([
      request(app).post("/api/users/login").send({
        email: producer1Email,
        password: "password123"
      }),
      request(app).post("/api/users/login").send({
        email: producer2Email,
        password: "password123"
      }),
      request(app).post("/api/users/login").send({
        email: customerEmail,
        password: "password123"
      })
    ]);

    producer1Cookie = p1.headers["set-cookie"][0].split(";")[0];
    producer2Cookie = p2.headers["set-cookie"][0].split(";")[0];
    customerCookie = c1.headers["set-cookie"][0].split(";")[0];
  });

  afterAll(async () => {
    if (createdOrderId) await Order.findByIdAndDelete(createdOrderId);
    if (createdToyId) await Toy.findByIdAndDelete(createdToyId);
    await User.deleteMany({
      email: { $in: [producer1Email, producer2Email, customerEmail] }
    });
    await mongoose.disconnect();
  });

  test("POST /api/toys allows producer to create a toy and blocks customer", async () => {
    const blocked = await request(app)
      .post("/api/toys")
      .set("Cookie", customerCookie)
      .send({ name: "Blocked Toy", emoji: "🧸", price: 299, category: "Plush", stock: 5 });
    expect(blocked.statusCode).toBe(403);

    const res = await request(app)
      .post("/api/toys")
      .set("Cookie", producer1Cookie)
      .send({
        name: `Jest Wooden Train ${ts}`,
        emoji: "🚂",
        price: 650,
        category: "Vehicles",
        stock: 10,
        description: "Handcrafted wooden train"
      });
    expect(res.statusCode).toBe(201);
    expect(res.body.data.name).toBe(`Jest Wooden Train ${ts}`);
    expect(res.body.data.price).toBe(650);
    expect(res.body.data.producerName).toBe("Producer One");
    createdToyId = res.body.data.id;
  });

  test("GET /api/toys and GET /api/toys/:id allow customer to view producer toys", async () => {
    const listRes = await request(app)
      .get("/api/toys")
      .set("Cookie", customerCookie);
    expect(listRes.statusCode).toBe(200);
    expect(listRes.body.data.some((t) => t.id === createdToyId)).toBe(true);

    const oneRes = await request(app)
      .get(`/api/toys/${createdToyId}`)
      .set("Cookie", customerCookie);
    expect(oneRes.statusCode).toBe(200);
    expect(oneRes.body.data.id).toBe(createdToyId);
  });

  test("PUT /api/toys/:id allows owning producer and blocks other producers", async () => {
    const otherTry = await request(app)
      .put(`/api/toys/${createdToyId}`)
      .set("Cookie", producer2Cookie)
      .send({ name: "Hijacked Toy", emoji: "🚂", price: 100, category: "Vehicles", stock: 5 });
    expect(otherTry.statusCode).toBe(403);

    const ownerRes = await request(app)
      .put(`/api/toys/${createdToyId}`)
      .set("Cookie", producer1Cookie)
      .send({
        name: `Updated Train ${ts}`,
        emoji: "🚂",
        price: 700,
        category: "Vehicles",
        stock: 10,
        description: "Updated handcrafted wooden train"
      });
    expect(ownerRes.statusCode).toBe(200);
    expect(ownerRes.body.data.name).toBe(`Updated Train ${ts}`);
    expect(ownerRes.body.data.price).toBe(700);
  });

  test("POST /api/orders lets customer place an order and decrements stock", async () => {
    const res = await request(app)
      .post("/api/orders")
      .set("Cookie", customerCookie)
      .send({
        items: [{ toyId: createdToyId, quantity: 3 }],
        shippingAddress: "99 Rainbow Ave"
      });
    expect(res.statusCode).toBe(201);
    expect(res.body.data.totalAmount).toBe(2100);
    expect(res.body.data.status).toBe("Processing");
    createdOrderId = res.body.data.id;

    const toyAfter = await request(app)
      .get(`/api/toys/${createdToyId}`)
      .set("Cookie", customerCookie);
    expect(toyAfter.body.data.stock).toBe(7);
    expect(toyAfter.body.data.soldCount).toBe(3);
  });

  test("POST /api/orders rejects quantities exceeding stock", async () => {
    const res = await request(app)
      .post("/api/orders")
      .set("Cookie", customerCookie)
      .send({
        items: [{ toyId: createdToyId, quantity: 999 }],
        shippingAddress: "99 Rainbow Ave"
      });
    expect(res.statusCode).toBe(400);
  });

  test("GET /api/orders and PATCH /api/orders/:id/status work for customer and producer", async () => {
    const custOrders = await request(app)
      .get("/api/orders")
      .set("Cookie", customerCookie);
    expect(custOrders.statusCode).toBe(200);
    expect(custOrders.body.data.some((o) => o.id === createdOrderId)).toBe(true);

    const custStatusTry = await request(app)
      .patch(`/api/orders/${createdOrderId}/status`)
      .set("Cookie", customerCookie)
      .send({ status: "Delivered" });
    expect(custStatusTry.statusCode).toBe(403);

    const prodStatusRes = await request(app)
      .patch(`/api/orders/${createdOrderId}/status`)
      .set("Cookie", producer1Cookie)
      .send({ status: "Shipped" });
    expect(prodStatusRes.statusCode).toBe(200);
    expect(prodStatusRes.body.data.status).toBe("Shipped");
  });

  test("DELETE /api/toys/:id allows owning producer to delete toy", async () => {
    const res = await request(app)
      .delete(`/api/toys/${createdToyId}`)
      .set("Cookie", producer1Cookie);
    expect(res.statusCode).toBe(200);
    createdToyId = "";
  });
});
