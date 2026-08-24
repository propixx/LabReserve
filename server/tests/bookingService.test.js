import test from "node:test";
import assert from "node:assert/strict";
import { buildOverlapQuery, validateBookingWindow } from "../src/services/bookingService.js";

test("overlap query uses the strict interval intersection rule", () => {
  const query = buildOverlapQuery({
    equipmentId: "equipment-1",
    startTime: "2030-01-10T10:00:00.000Z",
    endTime: "2030-01-10T12:00:00.000Z"
  });
  assert.equal(query.equipment, "equipment-1");
  assert.deepEqual(query.status, { $in: ["pending", "approved"] });
  assert.equal(query.startTime.$lt.toISOString(), "2030-01-10T12:00:00.000Z");
  assert.equal(query.endTime.$gt.toISOString(), "2030-01-10T10:00:00.000Z");
});

test("adjacent bookings do not overlap under the query rule", () => {
  const requestedStart = new Date("2030-01-10T10:00:00.000Z");
  const requestedEnd = new Date("2030-01-10T12:00:00.000Z");
  const existingStart = new Date("2030-01-10T08:00:00.000Z");
  const existingEnd = new Date("2030-01-10T10:00:00.000Z");
  const overlaps = existingStart < requestedEnd && existingEnd > requestedStart;
  assert.equal(overlaps, false);
});

test("booking window rejects duration above equipment limit", () => {
  const equipment = { bookingRules: { openingHour: 8, closingHour: 20, maxDurationHours: 4 } };
  const message = validateBookingWindow({
    startTime: "2030-01-10T10:00:00",
    endTime: "2030-01-10T15:00:00",
    equipment,
    now: new Date("2030-01-01T00:00:00")
  });
  assert.match(message, /cannot exceed 4 hours/);
});

test("booking window accepts a valid future reservation", () => {
  const equipment = { bookingRules: { openingHour: 8, closingHour: 20, maxDurationHours: 4 } };
  const message = validateBookingWindow({
    startTime: "2030-01-10T10:00:00",
    endTime: "2030-01-10T12:00:00",
    equipment,
    now: new Date("2030-01-01T00:00:00")
  });
  assert.equal(message, null);
});
