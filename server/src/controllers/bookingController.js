import { Booking } from "../models/Booking.js";
import { Equipment } from "../models/Equipment.js";
import { findBookingConflict, validateBookingWindow } from "../services/bookingService.js";
import { ApiError } from "../utils/ApiError.js";

const bookingPopulate = [
  { path: "equipment", select: "name category laboratory room imageUrl status" },
  { path: "user", select: "name email department" },
  { path: "reviewedBy", select: "name" }
];

export async function createBooking(req, res) {
  const { equipmentId, startTime, endTime, purpose } = req.body;
  if (!equipmentId || !startTime || !endTime || !purpose?.trim()) {
    throw new ApiError(400, "Equipment, start time, end time, and purpose are required");
  }

  const equipment = await Equipment.findById(equipmentId);
  if (!equipment) throw new ApiError(404, "Equipment not found");
  if (equipment.status !== "operational") throw new ApiError(409, "This equipment is currently unavailable");

  const windowError = validateBookingWindow({ startTime, endTime, equipment });
  if (windowError) throw new ApiError(400, windowError);

  const conflict = await findBookingConflict({ equipmentId, startTime, endTime });
  if (conflict) {
    throw new ApiError(409, "That time overlaps an existing reservation", {
      conflictingWindow: { startTime: conflict.startTime, endTime: conflict.endTime }
    });
  }

  const booking = await Booking.create({ equipment: equipmentId, user: req.user._id, startTime, endTime, purpose: purpose.trim() });
  await booking.populate(bookingPopulate);
  res.status(201).json({ success: true, data: { booking } });
}

export async function listMyBookings(req, res) {
  const bookings = await Booking.find({ user: req.user._id }).sort({ startTime: -1 }).populate(bookingPopulate);
  res.json({ success: true, data: { bookings } });
}

export async function listBookings(req, res) {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.equipmentId) filter.equipment = req.query.equipmentId;
  const bookings = await Booking.find(filter).sort({ startTime: 1 }).populate(bookingPopulate);
  res.json({ success: true, data: { bookings } });
}

export async function reviewBooking(req, res) {
  const { status, reviewNote = "" } = req.body;
  if (!["approved", "rejected"].includes(status)) throw new ApiError(400, "Status must be approved or rejected");

  const booking = await Booking.findById(req.params.id).populate("equipment");
  if (!booking) throw new ApiError(404, "Booking not found");
  if (booking.status !== "pending") throw new ApiError(409, "Only pending bookings can be reviewed");

  if (status === "approved") {
    const conflict = await findBookingConflict({
      equipmentId: booking.equipment._id,
      startTime: booking.startTime,
      endTime: booking.endTime,
      excludeBookingId: booking._id,
      statuses: ["approved"]
    });
    if (conflict) throw new ApiError(409, "Another booking was already approved for this time");
  }

  booking.status = status;
  booking.reviewedBy = req.user._id;
  booking.reviewNote = reviewNote.trim();
  await booking.save();
  await booking.populate(bookingPopulate);
  res.json({ success: true, data: { booking } });
}

export async function cancelBooking(req, res) {
  const booking = await Booking.findById(req.params.id);
  if (!booking) throw new ApiError(404, "Booking not found");
  const isOwner = booking.user.equals(req.user._id);
  if (!isOwner && req.user.role !== "admin") throw new ApiError(403, "You can cancel only your own bookings");
  if (!["pending", "approved"].includes(booking.status)) throw new ApiError(409, "This booking cannot be cancelled");
  if (booking.startTime <= new Date()) throw new ApiError(409, "A booking cannot be cancelled after it starts");

  booking.status = "cancelled";
  await booking.save();
  res.json({ success: true, data: { booking } });
}
