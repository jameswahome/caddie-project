// @ts-check
import express from "express";
import userRoutes from "./userRoutes.js";
import characterRoutes from "./characterRoutes.js";
import bookingRoutes from "./bookingRoutes.js";

const router = express.Router();

router.use(userRoutes);
router.use("/characters", characterRoutes);
router.use("/bookings", bookingRoutes);

export default router;
