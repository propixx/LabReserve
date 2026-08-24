import mongoose from "mongoose";

const equipmentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120, index: true },
    category: { type: String, required: true, trim: true, index: true },
    laboratory: { type: String, required: true, trim: true, index: true },
    room: { type: String, required: true, trim: true },
    description: { type: String, trim: true, maxlength: 1000, default: "" },
    status: { type: String, enum: ["operational", "maintenance", "unavailable"], default: "operational", index: true },
    imageUrl: { type: String, default: "" },
    imagePublicId: { type: String, default: "" },
    bookingRules: {
      openingHour: { type: Number, default: 8, min: 0, max: 23 },
      closingHour: { type: Number, default: 20, min: 1, max: 24 },
      maxDurationHours: { type: Number, default: 4, min: 1, max: 12 }
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
  },
  { timestamps: true }
);

equipmentSchema.index({ name: "text", category: "text", laboratory: "text", description: "text" });

export const Equipment = mongoose.model("Equipment", equipmentSchema);
