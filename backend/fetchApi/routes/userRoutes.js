//@ts-check
import express from "express";
import {
  getUser,
  getUsers,
  createUser,
  updateUser,
  deleteUser,
  loginUser,
  getMembers,
  getMember,
  getCaddies,
  getCaddy,
  updatePassword,
  currentUser,
} from "../controller/userController.js";
import { isAuth } from "../../middleware/isAuth.js";

const router = express.Router();

router.get("/users", isAuth, getUsers);
router.get("/users/:id", isAuth, getUser);
router.post("/users", createUser);
router.post("/users/update", isAuth, updateUser);
router.delete("/users/:id", isAuth, deleteUser);
router.post("/login", loginUser);
router.get("/members", isAuth, getMembers);
router.get("/members/:id", isAuth, getMember);
router.get("/caddies", isAuth, getCaddies);
router.get("/caddies/:id", isAuth, getCaddy);
router.post("/users/update/password", isAuth, updatePassword);
router.get("/current-user", isAuth, currentUser);
export default router;
