//@ts-check
import express from "express";
import {
  getCharacters,
  getCharacter,
  createCharacter,
  updateCharacter,
  deleteCharacter,
} from "../controller/characterController.js";
import { isAuth } from "../../middleware/isAuth.js";

const router = express.Router();

router.get("/", isAuth, getCharacters);
router.get("/:id", isAuth, getCharacter);
router.post("/", isAuth, createCharacter);
router.put("/:id", isAuth, updateCharacter);
router.delete("/:id", isAuth, deleteCharacter);

export default router;
