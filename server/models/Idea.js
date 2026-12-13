import mongoose from "mongoose";

const reportSchema = new mongoose.Schema(
  {
    reason: {
      type: String,
      enum: [
        "Spam",
        "Abusive content",
        "Personal information",
        "Inappropriate content",
        "Other",
      ],
      required: true,
    },
    details: {
      type: String,
      trim: true,
      maxlength: 300,
      default: "",
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false },
);

const ideaSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
    category: {
      type: String,
      required: true,
      enum: [
        "Technology",
        "Education",
        "Business",
        "Environment",
        "Health",
        "Other",
      ],
    },
    author: {
      type: String,
      trim: true,
      maxlength: 50,
      default: "Anonymous",
    },
    votes: {
      type: Number,
      default: 0,
      min: 0,
    },
    voters: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "removed", "deleted"],
      default: "pending",
      index: true,
    },
    deletionTokenHash: {
      type: String,
      select: false,
    },
    rejectionReason: {
      type: String,
      trim: true,
      maxlength: 300,
      default: "",
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    reports: {
      type: [reportSchema],
      default: [],
    },
    reportCount: {
      type: Number,
      default: 0,
    },

    // Soft delete information
    deletedAt: {
      type: Date,
      default: null,
    },
    deletedBy: {
      type: String,
      enum: ["user", "admin", null],
      default: null,
    },
    deletionReason: {
      type: String,
      trim: true,
      maxlength: 300,
      default: "",
    },
    statusBeforeDeletion: {
      type: String,
      enum: ["pending", "approved", "rejected", "removed", null],
      default: null,
    },
  },
  { timestamps: true },
);

const Idea = mongoose.model("Idea", ideaSchema);

export default Idea;
