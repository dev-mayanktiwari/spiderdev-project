import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import authRoutes from "./routes/auth.js";
import linkRoutes from "./routes/links.js";
import Link from "./models/Link.js";

const app = express();
const corsOptions = {
  origin: ["http://localhost:3000", "https://spiderdev-project.vercel.app/"],
};

app.use(cors(corsOptions)); // the React app runs on its own origin
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/links", linkRoutes);

app.get("/:slug", async (req, res) => {
  const link = await Link.findOne({ slug: req.params.slug });
  if (!link) return res.status(404).send("not found");
  res.redirect(302, link.longUrl);
});

app.use((err, req, res, next) => {
  console.error(err);
  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({ error: "invalid id" });
  }
  res.status(500).json({ error: "server error" });
});

export default app;
