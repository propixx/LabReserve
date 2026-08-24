import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { MongoMemoryServer } from "mongodb-memory-server";
import { app } from "../src/app.js";
import { connectDatabase, disconnectDatabase } from "../src/config/db.js";
import { User } from "../src/models/User.js";

let mongo;
let studentAgent;
let studentToken;
let adminToken;
let equipmentId;
let bookingId;
let ticketId;

const authorization = (token) => ({ Authorization: `Bearer ${token}` });

function futureWindow(days = 5) {
  const start = new Date();
  start.setDate(start.getDate() + days);
  start.setHours(10, 0, 0, 0);
  const end = new Date(start);
  end.setHours(12, 0, 0, 0);
  return { startTime: start.toISOString(), endTime: end.toISOString() };
}

before(async () => {
  process.env.NODE_ENV = "test";
  process.env.JWT_ACCESS_SECRET = "integration-access-secret-long-enough";
  process.env.JWT_REFRESH_SECRET = "integration-refresh-secret-long-enough";
  mongo = await MongoMemoryServer.create();
  await connectDatabase(mongo.getUri());

  const admin = new User({ name: "Lab Administrator", email: "admin.integration@example.com", role: "admin" });
  await admin.setPassword("AdminPass123!");
  await admin.save();
});

after(async () => {
  await disconnectDatabase();
  await mongo.stop();
});

test("register creates a student session", async () => {
  studentAgent = request.agent(app);
  const response = await studentAgent.post("/api/auth/register").send({
    name: "Integration Student",
    email: "student.integration@example.com",
    password: "StudentPass123!",
    department: "Chemical Engineering"
  }).expect(201);
  assert.equal(response.body.data.user.role, "student");
  assert.ok(response.body.data.accessToken);
  studentToken = response.body.data.accessToken;
});

test("HTTP-only refresh cookie rotates the access session", async () => {
  const response = await studentAgent.post("/api/auth/refresh").send({}).expect(200);
  assert.ok(response.body.data.accessToken);
  studentToken = response.body.data.accessToken;
});

test("admin logs in and creates equipment", async () => {
  const loginResponse = await request(app).post("/api/auth/login").send({
    email: "admin.integration@example.com",
    password: "AdminPass123!"
  }).expect(200);
  adminToken = loginResponse.body.data.accessToken;

  const createResponse = await request(app).post("/api/equipment").set(authorization(adminToken)).send({
    name: "Integration Test HPLC",
    category: "Chromatography",
    laboratory: "Analytical Lab",
    room: "Room T01",
    description: "Created by the isolated API integration test.",
    status: "operational"
  }).expect(201);
  equipmentId = createResponse.body.data.equipment._id;
  assert.equal(createResponse.body.data.equipment.createdBy.length, 24);
});

test("student creates one booking and an overlapping request is rejected", async () => {
  const window = futureWindow();
  const first = await request(app).post("/api/bookings").set(authorization(studentToken)).send({
    equipmentId,
    ...window,
    purpose: "Integration test sample analysis"
  }).expect(201);
  bookingId = first.body.data.booking._id;

  const conflict = await request(app).post("/api/bookings").set(authorization(studentToken)).send({
    equipmentId,
    ...window,
    purpose: "This interval must be rejected"
  }).expect(409);
  assert.match(conflict.body.error.message, /overlaps/);
});

test("admin approves the pending booking", async () => {
  const response = await request(app).patch(`/api/bookings/${bookingId}/review`).set(authorization(adminToken)).send({ status: "approved" }).expect(200);
  assert.equal(response.body.data.booking.status, "approved");
  assert.equal(response.body.data.booking.reviewedBy.name, "Lab Administrator");
});

test("maintenance report and administrator resolution update equipment status", async () => {
  const created = await request(app).post("/api/maintenance").set(authorization(studentToken)).send({
    equipmentId,
    title: "Unexpected vibration",
    description: "Visible vibration during the integration test.",
    priority: "high"
  }).expect(201);
  ticketId = created.body.data.ticket._id;

  await request(app).patch(`/api/maintenance/${ticketId}`).set(authorization(adminToken)).send({ status: "in_progress" }).expect(200);
  const resolved = await request(app).patch(`/api/maintenance/${ticketId}`).set(authorization(adminToken)).send({ status: "resolved", resolutionNote: "Recalibrated" }).expect(200);
  assert.equal(resolved.body.data.ticket.status, "resolved");

  const equipmentResponse = await request(app).get(`/api/equipment/${equipmentId}`).set(authorization(studentToken)).expect(200);
  assert.equal(equipmentResponse.body.data.equipment.status, "operational");
});
