import express from "express";
import {
  createUser,
  getUsers,
  updateUserStatus,
} from "../controllers/userInfoController.js";

const router = express.Router();

router.get("/", getUsers);
router.post("/", createUser);
router.post("/:id", updateUserStatus);

export default router;
