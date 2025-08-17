// @ts-check
import express from "express";
import {
  getBookings,
  getBooking,
  createBooking,
  updateBooking,
  acceptOrRejectBooking,
  deleteBooking,
  rateBooking,
  memberAnalytics,
  caddyAnalytics,
  adminAnalytics,
} from "../controller/bookingController.js";
const router = express.Router();
import { isAuth } from "../../middleware/isAuth.js";

router.get("/", isAuth, getBookings);
router.get("/:id", isAuth, getBooking);
router.post("/", isAuth, createBooking);
router.put("/:id", isAuth, updateBooking);
router.put("/acceptOrReject/:id", isAuth, acceptOrRejectBooking);
router.delete("/:id", isAuth, deleteBooking);
router.put("/rate/:id", isAuth, rateBooking);
router.get("/member/analytics", isAuth, memberAnalytics);
router.get("/caddy/analytics", isAuth, caddyAnalytics);
router.get("/admin/analytics", isAuth, adminAnalytics);
export default router;
