import mongoose from "mongoose";

const maintenanceTicketSchema = new mongoose.Schema(
  {
    equipment: { type: mongoose.Schema.Types.ObjectId, ref: "Equipment", required: true, index: true },
    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 1000 },
    priority: { type: String, enum: ["low", "medium", "high"], default: "medium" },
    status: { type: String, enum: ["open", "in_progress", "resolved"], default: "open", index: true },
    resolutionNote: { type: String, trim: true, maxlength: 500, default: "" },
    resolvedAt: { type: Date, default: null }
  },
  { timestamps: true }
);

export const MaintenanceTicket = mongoose.model("MaintenanceTicket", maintenanceTicketSchema);
