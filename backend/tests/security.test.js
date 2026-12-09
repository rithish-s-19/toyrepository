import request from "supertest";
import { jest } from "@jest/globals";

describe("Deployment Security: Enforced HTTPS & CORS", () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
    jest.resetModules();
  });

  test("CORS allows configured FRONTEND_URL and blocks untrusted origin", async () => {
    process.env.NODE_ENV = "production";
    process.env.FRONTEND_URL = "https://toyjoy-store.vercel.app";

    const { default: prodApp } = await import(`../app.js?t=${Date.now()}`);

    const allowedRes = await request(prodApp)
      .get("/api/health")
      .set("Origin", "https://toyjoy-store.vercel.app")
      .set("X-Forwarded-Proto", "https");
    expect(allowedRes.statusCode).toBe(200);
    expect(allowedRes.headers["access-control-allow-origin"]).toBe(
      "https://toyjoy-store.vercel.app"
    );

    const blockedRes = await request(prodApp)
      .get("/api/health")
      .set("Origin", "https://evil-site.example")
      .set("X-Forwarded-Proto", "https");
    expect(blockedRes.statusCode).toBe(403);
  });

  test("Enforces HTTPS in production when X-Forwarded-Proto is http", async () => {
    process.env.NODE_ENV = "production";
    process.env.FRONTEND_URL = "https://toyjoy-store.vercel.app";

    const { default: prodApp } = await import(`../app.js?t=${Date.now() + 1}`);

    const getRes = await request(prodApp)
      .get("/api/health")
      .set("Host", "toyjoy-backend.onrender.com")
      .set("X-Forwarded-Proto", "http");
    expect(getRes.statusCode).toBe(301);
    expect(getRes.headers.location).toBe("https://toyjoy-backend.onrender.com/api/health");

    const postRes = await request(prodApp)
      .post("/api/users/login")
      .set("X-Forwarded-Proto", "http")
      .send({ email: "a@b.com", password: "password123" });
    expect(postRes.statusCode).toBe(403);
  });
});
