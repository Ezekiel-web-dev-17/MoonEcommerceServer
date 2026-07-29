import express from "express";
import { handleRegister, signIn } from "../controllers/userController.js";
const router = express.Router();

router.post("/sign-up", handleRegister);
router.post("/sign-in", signIn);

export default router;
