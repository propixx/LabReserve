import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    equipment: { type: mongoose.Schema.Types.ObjectId, ref: "Equipment", required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    startTime: { type: Date, required: true, index: true },
    endTime: { type: Date, required: true, index: true },
    purpose: { type: String, required: true, trim: true, maxlength: 250 },
    status: { type: String, enum: ["pending", "approved", "rejected", "cancelled"], default: "pending", index: true },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    reviewNote: { type: String, trim: true, maxlength: 250, default: "" }
  },
  { timestamps: true }
);

bookingSchema.index({ equipment: 1, startTime: 1, endTime: 1, status: 1 });
bookingSchema.pre("validate", function validateTimes(next) {
  if (this.startTime && this.endTime && this.endTime <= this.startTime) {
    return next(new Error("End time must be after start time"));
  }
  next();
});

export const Booking = mongoose.model("Booking", bookingSchema);
