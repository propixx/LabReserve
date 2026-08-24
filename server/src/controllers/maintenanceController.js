import { Equipment } from "../models/Equipment.js";
import { MaintenanceTicket } from "../models/MaintenanceTicket.js";
import { ApiError } from "../utils/ApiError.js";

const populate = [
  { path: "equipment", select: "name laboratory room imageUrl status" },
  { path: "reportedBy", select: "name email" }
];

export async function createTicket(req, res) {
  const { equipmentId, title, description, priority = "medium" } = req.body;
  if (!equipmentId || !title?.trim() || !description?.trim()) {
    throw new ApiError(400, "Equipment, title, and description are required");
  }
  if (!(await Equipment.exists({ _id: equipmentId }))) throw new ApiError(404, "Equipment not found");

  const ticket = await MaintenanceTicket.create({
    equipment: equipmentId, reportedBy: req.user._id, title: title.trim(), description: description.trim(), priority
  });
  await ticket.populate(populate);
  res.status(201).json({ success: true, data: { ticket } });
}

export async function listTickets(req, res) {
  const filter = req.user.role === "admin" ? {} : { reportedBy: req.user._id };
  if (req.query.status) filter.status = req.query.status;
  const tickets = await MaintenanceTicket.find(filter).sort({ createdAt: -1 }).populate(populate);
  res.json({ success: true, data: { tickets } });
}

export async function updateTicket(req, res) {
  const { status, resolutionNote = "" } = req.body;
  if (!["open", "in_progress", "resolved"].includes(status)) throw new ApiError(400, "Invalid maintenance status");
  const ticket = await MaintenanceTicket.findById(req.params.id);
  if (!ticket) throw new ApiError(404, "Maintenance ticket not found");

  ticket.status = status;
  ticket.resolutionNote = resolutionNote.trim();
  ticket.resolvedAt = status === "resolved" ? new Date() : null;
  await ticket.save();

  if (status === "in_progress") await Equipment.findByIdAndUpdate(ticket.equipment, { status: "maintenance" });
  if (status === "resolved") await Equipment.findByIdAndUpdate(ticket.equipment, { status: "operational" });

  await ticket.populate(populate);
  res.json({ success: true, data: { ticket } });
}
