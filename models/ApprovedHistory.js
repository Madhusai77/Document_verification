const mongoose = require("mongoose");

const approvalHistorySchema = new mongoose.Schema(
  {
    documentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Document",
      required: true
    },

    action: {
      type: String,
      enum: ["approved", "rejected"],
      required: true
    },

    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    adminNote: {
      type: String
    },

    adminVoicePath: {
      type: String
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("ApprovalHistory", approvalHistorySchema);
