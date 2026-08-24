import { Booking } from "../models/Booking.js";

export function buildOverlapQuery({ equipmentId, startTime, endTime, excludeBookingId, statuses = ["pending", "approved"] }) {
  const query = {
    equipment: equipmentId,
    status: { $in: statuses },
    startTime: { $lt: new Date(endTime) },
    endTime: { $gt: new Date(startTime) }
  };
  if (excludeBookingId) query._id = { $ne: excludeBookingId };
  return query;
}

function hourInTimeZone(value, timeZone = process.env.LAB_TIME_ZONE || "Asia/Kolkata") {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", hourCycle: "h23" }).formatToParts(value);
  return Number(parts.find((part) => part.type === "hour")?.value);
}

export async function findBookingConflict(input, BookingModel = Booking) {
  return BookingModel.findOne(buildOverlapQuery(input));
}

export function validateBookingWindow({ startTime, endTime, equipment, now = new Date() }) {
  const start = new Date(startTime);
  const end = new Date(endTime);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return "Start and end time must be valid dates";
  if (start < now) return "Bookings cannot start in the past";
  if (end <= start) return "End time must be after start time";

  const durationHours = (end - start) / 3_600_000;
  if (durationHours > equipment.bookingRules.maxDurationHours) {
    return `Booking cannot exceed ${equipment.bookingRules.maxDurationHours} hours`;
  }
  if (hourInTimeZone(start) < equipment.bookingRules.openingHour || hourInTimeZone(end) > equipment.bookingRules.closingHour) {
    return `Equipment can be booked between ${equipment.bookingRules.openingHour}:00 and ${equipment.bookingRules.closingHour}:00`;
  }
  return null;
}
