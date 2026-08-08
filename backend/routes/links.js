import { Router } from "express";
import { customAlphabet } from "nanoid";
import Link from "../models/Link.js";
import { auth } from "../middleware/auth.js";

const router = Router();

const nanoid = customAlphabet(
  "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ",
  7,
);

function isValidUrl(str) {
  try {
    const u = new URL(str);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

router.use(auth); // everything below is protected

router.get("/", async (req, res) => {
  const links = await Link.find({ userId: req.user.id }).sort("-createdAt");
  res.json(links);
});

router.post("/", async (req, res) => {
  const { longUrl } = req.body;

  if (!isValidUrl(longUrl)) {
    return res.status(400).json({ error: "invalid url" });
  }

  // retry on duplicate-key; the unique index is the real guard
  for (let i = 0; i < 5; i++) {
    try {
      const link = await Link.create({
        slug: nanoid(),
        longUrl,
        userId: req.user.id,
      });
      return res.status(201).json({
        slug: link.slug,
        shortUrl: `${process.env.BASE_URL}/${link.slug}`,
        longUrl: link.longUrl,
      });
    } catch (err) {
      if (err.code !== 11000) throw err; // not a collision — real error
    }
  }

  res.status(500).json({ error: "could not generate slug" });
});

router.delete("/:id", async (req, res) => {
  const deleted = await Link.findOneAndDelete({
    _id: req.params.id,
    userId: req.user.id, // ownership check baked into the query
  });

  if (!deleted) return res.status(404).json({ error: "not found" });
  res.status(204).end();
});

export default router;
