import { describe, expect, it } from "vitest";
import { defaultBookingWindow, formatDate, toLocalInputValue } from "./date.js";

describe("date helpers", () => {
  it("creates a two-hour default booking window", () => {
    const window = defaultBookingWindow();
    const duration = new Date(window.endTime) - new Date(window.startTime);
    expect(duration).toBe(2 * 60 * 60 * 1000);
  });

  it("formats a date for the interface", () => {
    expect(formatDate("2030-01-10T10:00:00.000Z")).toMatch(/2030/);
  });

  it("returns the datetime-local input shape", () => {
    expect(toLocalInputValue(new Date("2030-01-10T10:30:00"))).toMatch(/^2030-01-10T10:30$/);
  });
});
