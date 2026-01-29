const mongoose = require("mongoose");

const voiceNoteSchema = new mongoose.Schema(
  {
    documentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Document",
      required: true
    },

    filePath: {
      type: String,
      required: true
    },

    duration: {
      type: Number // seconds
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    creatorRole: {
      type: String,
      enum: ["letters", "contracts", "department", "admin"],
      required: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("VoiceNote", voiceNoteSchema);
