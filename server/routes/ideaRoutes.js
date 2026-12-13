import express from "express";
import crypto from "crypto";
import { rateLimit } from "express-rate-limit";

import Idea from "../models/Idea.js";
import { validateIdeaContent } from "../utils/contentFilter.js";

const router = express.Router();

const submissionLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  message: {
    success: false,
    message: "Too many submissions. Please try again later.",
  },
});

const reportLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  message: {
    success: false,
    message: "Too many reports. Please try again later.",
  },
});

const validCategories = [
  "Technology",
  "Education",
  "Business",
  "Environment",
  "Health",
  "Other",
];

// GET approved ideas
router.get("/", async (req, res) => {
  try {
    const { search = "", category = "", sort = "newest" } = req.query;

    const filter = { status: "approved" };

    if (category && category !== "All") {
      filter.category = category;
    }

    if (search.trim()) {
      filter.$or = [
        { title: { $regex: search.trim(), $options: "i" } },
        { description: { $regex: search.trim(), $options: "i" } },
        { author: { $regex: search.trim(), $options: "i" } },
      ];
    }

    let query = Idea.find(filter);

    if (sort === "popular") {
      query = query.sort({ votes: -1, createdAt: -1 });
    } else if (sort === "featured") {
      query = query.sort({ isFeatured: -1, createdAt: -1 });
    } else {
      query = query.sort({ createdAt: -1 });
    }

    const ideas = await query;

    res.json({
      success: true,
      count: ideas.length,
      ideas,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch ideas.",
    });
  }
});

// Submit idea
router.post("/", submissionLimiter, async (req, res) => {
  try {
    const { title, description, category, author = "Anonymous" } = req.body;

    if (
      !title ||
      !description ||
      !category ||
      title.trim().length < 5 ||
      title.trim().length > 100 ||
      description.trim().length < 20 ||
      description.trim().length > 1000 ||
      author.trim().length > 50
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid idea information.",
      });
    }

    if (!validCategories.includes(category)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category.",
      });
    }

    if (validateIdeaContent({ title, description, author })) {
      return res.status(400).json({
        success: false,
        message: "Please remove inappropriate language.",
      });
    }

    const deletionToken = crypto.randomBytes(32).toString("hex");

    const deletionTokenHash = crypto
      .createHash("sha256")
      .update(deletionToken)
      .digest("hex");

    const idea = await Idea.create({
      title: title.trim(),
      description: description.trim(),
      category,
      author: author.trim() || "Anonymous",
      deletionTokenHash,
      status: "pending",
    });

    const ideaResponse = idea.toObject();
    delete ideaResponse.deletionTokenHash;

    res.status(201).json({
      success: true,
      message: "Your idea has been submitted for review.",
      idea: ideaResponse,
      deletionToken,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to submit idea.",
    });
  }
});

// User soft delete: allowed within one hour
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const deletionToken = req.headers["x-deletion-token"];

    if (
      !deletionToken ||
      typeof deletionToken !== "string" ||
      !/^[a-f0-9]{64}$/i.test(deletionToken)
    ) {
      return res.status(401).json({
        success: false,
        message: "Valid deletion token required.",
      });
    }

    const idea = await Idea.findById(id).select("+deletionTokenHash");

    if (!idea) {
      return res.status(404).json({
        success: false,
        message: "Idea not found.",
      });
    }

    if (idea.status === "deleted") {
      return res.status(400).json({
        success: false,
        message: "This idea has already been deleted.",
      });
    }

    const age = Date.now() - new Date(idea.createdAt).getTime();
    const oneHour = 60 * 60 * 1000;

    if (age > oneHour) {
      return res.status(403).json({
        success: false,
        message: "The one-hour deletion period has expired.",
      });
    }

    if (!idea.deletionTokenHash) {
      return res.status(401).json({
        success: false,
        message: "Deletion permission not available.",
      });
    }

    const submittedHash = crypto
      .createHash("sha256")
      .update(deletionToken)
      .digest("hex");

    const storedHash = Buffer.from(idea.deletionTokenHash, "hex");
    const incomingHash = Buffer.from(submittedHash, "hex");

    if (
      storedHash.length !== incomingHash.length ||
      !crypto.timingSafeEqual(storedHash, incomingHash)
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid deletion token.",
      });
    }

    idea.statusBeforeDeletion = idea.status;
    idea.status = "deleted";
    idea.deletedAt = new Date();
    idea.deletedBy = "user";
    idea.deletionReason = "Deleted by submitter";

    await idea.save();

    res.json({
      success: true,
      message: "Idea deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete idea.",
    });
  }
});

// Vote
router.post("/:id/vote", async (req, res) => {
  try {
    const { voterId } = req.body;

    if (!voterId || typeof voterId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Voter ID required.",
      });
    }

    const idea = await Idea.findOne({
      _id: req.params.id,
      status: "approved",
    });

    if (!idea) {
      return res.status(404).json({
        success: false,
        message: "Idea not found.",
      });
    }

    const alreadyVoted = idea.voters.includes(voterId);

    if (alreadyVoted) {
      idea.voters = idea.voters.filter((id) => id !== voterId);
      idea.votes = Math.max(0, idea.votes - 1);
    } else {
      idea.voters.push(voterId);
      idea.votes += 1;
    }

    await idea.save();

    res.json({
      success: true,
      votes: idea.votes,
      voted: !alreadyVoted,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update vote.",
    });
  }
});

// Report
router.post("/:id/report", reportLimiter, async (req, res) => {
  try {
    const { reason, details = "" } = req.body;

    const validReasons = [
      "Spam",
      "Abusive content",
      "Personal information",
      "Inappropriate content",
      "Other",
    ];

    if (
      !validReasons.includes(reason) ||
      typeof details !== "string" ||
      details.length > 300
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid report information.",
      });
    }

    const idea = await Idea.findOne({
      _id: req.params.id,
      status: "approved",
    });

    if (!idea) {
      return res.status(404).json({
        success: false,
        message: "Idea not found.",
      });
    }

    idea.reports.push({
      reason,
      details: details.trim(),
    });

    idea.reportCount += 1;

    await idea.save();

    res.json({
      success: true,
      message: "Report submitted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to submit report.",
    });
  }
});

export default router;
