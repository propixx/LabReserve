import { Router } from "express";
import { createEquipment, deleteEquipment, equipmentFilters, getEquipment, listEquipment, updateEquipment } from "../controllers/equipmentController.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { uploadEquipmentImage } from "../middleware/upload.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const equipmentRouter = Router();
equipmentRouter.use(authenticate);
equipmentRouter.get("/filters", asyncHandler(equipmentFilters));
equipmentRouter.get("/", asyncHandler(listEquipment));
equipmentRouter.get("/:id", asyncHandler(getEquipment));
equipmentRouter.post("/", authorize("admin"), uploadEquipmentImage.single("image"), asyncHandler(createEquipment));
equipmentRouter.patch("/:id", authorize("admin"), uploadEquipmentImage.single("image"), asyncHandler(updateEquipment));
equipmentRouter.delete("/:id", authorize("admin"), asyncHandler(deleteEquipment));
