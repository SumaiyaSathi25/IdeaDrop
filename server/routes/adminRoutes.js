import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { rateLimit } from "express-rate-limit";

import Idea from "../models/Idea.js";
import adminAuth from "../middleware/adminAuth.js";

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  message: {
    success: false,
    message: "Too many login attempts. Try again later.",
  },
});

// Admin login
router.post("/login", loginLimiter, async (req, res) => {
  try {
    const { username, password } = req.body;

    if (
      username !== process.env.ADMIN_USERNAME ||
      !password ||
      !process.env.ADMIN_PASSWORD_HASH
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password.",
      });
    }

    const passwordMatch = await bcrypt.compare(
      password,
      process.env.ADMIN_PASSWORD_HASH,
    );

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password.",
      });
    }

    const token = jwt.sign(
      {
        role: "admin",
        username,
      },
      process.env.JWT_SECRET,
      { expiresIn: "4h" },
    );

    res.json({
      success: true,
      token,
      username,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Admin login failed.",
    });
  }
});

// Protect all routes below this line
router.use(adminAuth);

// Get ideas by status
router.get("/ideas", async (req, res) => {
  try {
    const { status = "pending" } = req.query;

    const allowedStatuses = [
      "pending",
      "approved",
      "rejected",
      "removed",
      "deleted",
      "all",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status filter.",
      });
    }

    let filter = {};

    if (status !== "all") {
      if (status === "pending") {
        filter = {
          $or: [{ status: "pending" }, { status: { $exists: false } }],
        };
      } else {
        filter.status = status;
      }
    }

    const ideas = await Idea.find(filter).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: ideas.length,
      ideas,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch admin ideas.",
    });
  }
});

// Approve idea
router.patch("/ideas/:id/approve", async (req, res) => {
  try {
    const idea = await Idea.findById(req.params.id);

    if (!idea || idea.status === "deleted") {
      return res.status(404).json({
        success: false,
        message: "Idea not found or unavailable.",
      });
    }

    idea.status = "approved";
    idea.rejectionReason = "";

    await idea.save();

    res.json({
      success: true,
      message: "Idea approved.",
      idea,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to approve idea.",
    });
  }
});

// Reject idea
router.patch("/ideas/:id/reject", async (req, res) => {
  try {
    const { reason = "" } = req.body;

    if (typeof reason !== "string" || reason.length > 300) {
      return res.status(400).json({
        success: false,
        message: "Invalid rejection reason.",
      });
    }

    const idea = await Idea.findById(req.params.id);

    if (!idea || idea.status === "deleted") {
      return res.status(404).json({
        success: false,
        message: "Idea not found or unavailable.",
      });
    }

    idea.status = "rejected";
    idea.rejectionReason = reason.trim();

    await idea.save();

    res.json({
      success: true,
      message: "Idea rejected.",
      idea,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to reject idea.",
    });
  }
});

// Admin soft delete / remove
router.patch("/ideas/:id/remove", async (req, res) => {
  try {
    const idea = await Idea.findById(req.params.id);

    if (!idea) {
      return res.status(404).json({
        success: false,
        message: "Idea not found.",
      });
    }

    if (idea.status === "deleted") {
      return res.status(400).json({
        success: false,
        message: "Idea is already deleted.",
      });
    }

    idea.statusBeforeDeletion = idea.status;
    idea.status = "deleted";
    idea.deletedAt = new Date();
    idea.deletedBy = "admin";
    idea.deletionReason = "Removed by admin";

    await idea.save();

    res.json({
      success: true,
      message: "Idea moved to Deleted Ideas.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to remove idea.",
    });
  }
});

// Restore deleted idea
router.patch("/ideas/:id/restore", async (req, res) => {
  try {
    const idea = await Idea.findOne({
      _id: req.params.id,
      status: "deleted",
    });

    if (!idea) {
      return res.status(404).json({
        success: false,
        message: "Deleted idea not found.",
      });
    }

    idea.status = idea.statusBeforeDeletion || "pending";
    idea.deletedAt = null;
    idea.deletedBy = null;
    idea.deletionReason = "";
    idea.statusBeforeDeletion = null;

    await idea.save();

    res.json({
      success: true,
      message: "Idea restored successfully.",
      idea,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to restore idea.",
    });
  }
});

// Permanently delete
router.delete("/ideas/:id/permanent", async (req, res) => {
  try {
    const idea = await Idea.findOne({
      _id: req.params.id,
      status: "deleted",
    });

    if (!idea) {
      return res.status(404).json({
        success: false,
        message: "Deleted idea not found.",
      });
    }

    await Idea.deleteOne({ _id: idea._id });

    res.json({
      success: true,
      message: "Idea permanently deleted.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to permanently delete idea.",
    });
  }
});

// Feature / unfeature
router.patch("/ideas/:id/feature", async (req, res) => {
  try {
    const { isFeatured } = req.body;

    if (typeof isFeatured !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isFeatured must be true or false.",
      });
    }

    const idea = await Idea.findOne({
      _id: req.params.id,
      status: "approved",
    });

    if (!idea) {
      return res.status(404).json({
        success: false,
        message: "Approved idea not found.",
      });
    }

    idea.isFeatured = isFeatured;
    await idea.save();

    res.json({
      success: true,
      message: isFeatured ? "Idea featured." : "Feature removed.",
      idea,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update featured status.",
    });
  }
});

// Dashboard statistics
router.get("/stats", async (req, res) => {
  try {
    const [pending, approved, rejected, deleted, removed, total, reports] =
      await Promise.all([
        Idea.countDocuments({ status: "pending" }),
        Idea.countDocuments({ status: "approved" }),
        Idea.countDocuments({ status: "rejected" }),
        Idea.countDocuments({ status: "deleted" }),
        Idea.countDocuments({ status: "removed" }),
        Idea.countDocuments(),
        Idea.aggregate([
          { $group: { _id: null, total: { $sum: "$reportCount" } } },
        ]),
      ]);

    res.json({
      success: true,
      stats: {
        pending,
        approved,
        rejected,
        deleted: deleted + removed,
        total,
        reports: reports[0]?.total || 0,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard statistics.",
    });
  }
});

export default router;
