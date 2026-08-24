import { Booking } from "../models/Booking.js";
import { Equipment } from "../models/Equipment.js";
import { MaintenanceTicket } from "../models/MaintenanceTicket.js";

export async function dashboardSummary(req, res) {
  const now = new Date();
  const bookingFilter = req.user.role === "admin" ? {} : { user: req.user._id };
  const maintenanceFilter = req.user.role === "admin" ? { status: { $ne: "resolved" } } : { reportedBy: req.user._id, status: { $ne: "resolved" } };

  const [equipmentCount, availableCount, upcomingBookings, openTickets] = await Promise.all([
    Equipment.countDocuments(),
    Equipment.countDocuments({ status: "operational" }),
    Booking.find({ ...bookingFilter, startTime: { $gte: now }, status: { $in: ["pending", "approved"] } })
      .sort({ startTime: 1 }).limit(5).populate("equipment", "name laboratory room imageUrl"),
    MaintenanceTicket.find(maintenanceFilter).sort({ createdAt: -1 }).limit(5).populate("equipment", "name laboratory room status")
  ]);

  res.json({ success: true, data: { equipmentCount, availableCount, upcomingBookings, openTickets } });
}
