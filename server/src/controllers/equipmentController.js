import { Booking } from "../models/Booking.js";
import { Equipment } from "../models/Equipment.js";
import { uploadImageBuffer, removeImage } from "../services/cloudinary.js";
import { ApiError } from "../utils/ApiError.js";

const escapeRegex = (value = "") => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export async function listEquipment(req, res) {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 8));
  const filter = {};
  if (req.query.search) {
    const pattern = new RegExp(escapeRegex(req.query.search.trim()), "i");
    filter.$or = [{ name: pattern }, { category: pattern }, { laboratory: pattern }, { description: pattern }];
  }
  if (req.query.category) filter.category = req.query.category;
  if (req.query.laboratory) filter.laboratory = req.query.laboratory;
  if (req.query.status) filter.status = req.query.status;

  const [items, total] = await Promise.all([
    Equipment.find(filter).sort({ name: 1 }).skip((page - 1) * limit).limit(limit).lean(),
    Equipment.countDocuments(filter)
  ]);

  const now = new Date();
  const withAvailability = await Promise.all(items.map(async (item) => {
    const active = await Booking.findOne({ equipment: item._id, status: "approved", endTime: { $gt: now } })
      .sort({ startTime: 1 }).select("startTime endTime").lean();
    return { ...item, nextAvailable: active?.endTime || now };
  }));

  res.json({ success: true, data: { items: withAvailability, pagination: { page, limit, total, pages: Math.ceil(total / limit) } } });
}

export async function getEquipment(req, res) {
  const equipment = await Equipment.findById(req.params.id).lean();
  if (!equipment) throw new ApiError(404, "Equipment not found");
  res.json({ success: true, data: { equipment } });
}

export async function createEquipment(req, res) {
  const { name, category, laboratory, room, description = "", status = "operational", imageUrl = "" } = req.body;
  if (![name, category, laboratory, room].every((value) => value?.trim())) {
    throw new ApiError(400, "Name, category, laboratory, and room are required");
  }
  const uploaded = await uploadImageBuffer(req.file);
  const equipment = await Equipment.create({
    name: name.trim(), category: category.trim(), laboratory: laboratory.trim(), room: room.trim(), description: description.trim(),
    status, imageUrl: uploaded?.imageUrl || imageUrl.trim(), imagePublicId: uploaded?.imagePublicId || "", createdBy: req.user._id
  });
  res.status(201).json({ success: true, data: { equipment } });
}

export async function updateEquipment(req, res) {
  const equipment = await Equipment.findById(req.params.id);
  if (!equipment) throw new ApiError(404, "Equipment not found");

  const allowed = ["name", "category", "laboratory", "room", "description", "status", "imageUrl", "bookingRules"];
  for (const field of allowed) if (req.body[field] !== undefined) equipment[field] = req.body[field];

  const uploaded = await uploadImageBuffer(req.file);
  if (uploaded) {
    await removeImage(equipment.imagePublicId);
    equipment.imageUrl = uploaded.imageUrl;
    equipment.imagePublicId = uploaded.imagePublicId;
  }
  await equipment.save();
  res.json({ success: true, data: { equipment } });
}

export async function deleteEquipment(req, res) {
  const equipment = await Equipment.findById(req.params.id);
  if (!equipment) throw new ApiError(404, "Equipment not found");
  if (await Booking.exists({ equipment: equipment._id, status: { $in: ["pending", "approved"] }, endTime: { $gt: new Date() } })) {
    throw new ApiError(409, "Equipment with future bookings cannot be deleted");
  }
  await removeImage(equipment.imagePublicId);
  await equipment.deleteOne();
  res.json({ success: true, data: { message: "Equipment deleted" } });
}

export async function equipmentFilters(_req, res) {
  const [categories, laboratories] = await Promise.all([Equipment.distinct("category"), Equipment.distinct("laboratory")]);
  res.json({ success: true, data: { categories: categories.sort(), laboratories: laboratories.sort() } });
}
