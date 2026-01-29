const mongoose = require("mongoose");

const documentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true
    },

    documentType: {
      type: String,
      enum: ["letter", "contract", "department"],
      required: true
    },

    filePath: {
      type: String,
      required: true
    },

    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    uploaderRole: {
      type: String,
      enum: ["letters", "contracts", "department"],
      required: true
    },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending"
    },

    uploaderNote: {
      type: String
    },

    adminNote: {
      type: String
    },

    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },

    approvedAt: {
      type: Date
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Document", documentSchema);
