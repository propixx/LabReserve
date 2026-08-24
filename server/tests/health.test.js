import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { app } from "../src/app.js";

test("GET /api/health returns service status", async () => {
  const response = await request(app).get("/api/health").expect(200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.data.status, "ok");
  assert.equal(response.body.data.service, "labreserve-api");
});

test("unknown API route uses the consistent error shape", async () => {
  const response = await request(app).get("/api/does-not-exist").expect(404);
  assert.equal(response.body.success, false);
  assert.match(response.body.error.message, /Route not found/);
});
