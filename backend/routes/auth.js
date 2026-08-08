import { Router } from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = Router();

const sign = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

router.post("/register", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "email and password required" });
  }

  const exists = await User.findOne({ email });
  if (exists)
    return res.status(409).json({ error: "email already registered" });

  const user = await User.create({ email, password });
  res.status(201).json({ token: sign(user._id) });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ error: "invalid credentials" });
  }

  res.json({ token: sign(user._id) });
});

export default router;
