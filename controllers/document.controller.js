const Document = require("../models/Document");
const VoiceNote = require("../models/VoiceNote");

exports.uploadDocumentOrVoice = async (req, res) => {
  try {
    const { title, documentType, uploaderNote } = req.body;

    // Document upload (including standalone voice notes)
    if (req.file && (!req.file.mimetype.startsWith("audio") || !req.body.documentId)) {
      const doc = await Document.create({
        title,
        documentType,
        filePath: req.file.path,
        uploadedBy: req.user._id,
        uploaderRole: req.user.role,
        uploaderNote
      });

      return res.status(201).json({
        message: "Document uploaded",
        document: doc
      });
    }

    // Voice note attachment to existing document
    if (req.file && req.file.mimetype.startsWith("audio") && req.body.documentId) {
      const voice = await VoiceNote.create({
        documentId: req.body.documentId,
        filePath: req.file.path,
        createdBy: req.user._id,
        creatorRole: req.user.role
      });

      return res.status(201).json({
        message: "Voice note uploaded",
        voice
      });
    }

    res.status(400).json({ message: "No file uploaded" });
  } catch (err) {
    res.status(500).json({ message: "Upload failed" });
  }
};


exports.getAllDocuments = async (req, res) => {
  try {
    let documents;

    if (req.user.role === "admin") {
      documents = await Document.find()
        .populate("uploadedBy", "name email role")
        .sort({ createdAt: -1 });
    } else {
      documents = await Document.find({ uploadedBy: req.user._id })
        .populate("uploadedBy", "name email role")
        .sort({ createdAt: -1 });
    }

    const formattedDocs = documents.map(doc => ({
      _id: doc._id,
      title: doc.title,
      documentType: doc.documentType,
      filePath: doc.filePath,
      uploaderRole: doc.uploaderRole,
      status: doc.status,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
      name: doc.uploadedBy?.name || "",
      email: doc.uploadedBy?.email || ""
    }));

    res.json({ documents: formattedDocs });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch documents" });
  }
};

exports.getDocumentById = async (req, res) => {
  try {
    const document = await Document.findById(req.params.id)
      .populate("uploadedBy", "name email role");

    if (!document) {
      return res.status(404).json({ message: "Document not found" });
    }

    // Access control
    if (
      req.user.role !== "admin" &&
      document.uploadedBy._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: "Access denied" });
    }

    // Fetch associated voice notes
    const voiceNotes = await VoiceNote.find({ documentId: document._id })
      .sort({ createdAt: -1 });

    const formattedDoc = {
      _id: document._id,
      title: document.title,
      documentType: document.documentType,
      filePath: document.filePath,
      uploaderRole: document.uploaderRole,
      status: document.status,
      uploaderNote: document.uploaderNote || "",
      adminNote: document.adminNote || "",
      createdAt: document.createdAt,
      updatedAt: document.updatedAt,
      name: document.uploadedBy?.name || "",
      email: document.uploadedBy?.email || "",
      voiceNotes: voiceNotes.map(vn => ({
        _id: vn._id,
        filePath: vn.filePath,
        duration: vn.duration,
        createdAt: vn.createdAt
      }))
    };

    res.json({ document: formattedDoc });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch document" });
  }
};


exports.updateDocument = async (req, res) => {
  try {
    const { title, uploaderNote } = req.body;

    const document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({ message: "Document not found" });
    }

    // Only owner can update
    if (document.uploadedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Access denied" });
    }

    // ❌ BLOCK if approved or rejected
    if (document.status !== "pending") {
      return res.status(400).json({
        message: "Approved or rejected documents cannot be modified"
      });
    }

    // Allowed updates
    if (title) document.title = title;
    if (uploaderNote) document.uploaderNote = uploaderNote;

    await document.save();

    res.json({
      message: "Document updated successfully",
      document
    });
  } catch (err) {
    res.status(500).json({ message: "Update failed" });
  }
};
const path = require("path");
const fs = require("fs");

exports.downloadDocument = async (req, res) => {
  try {
    // Handle both query params (?path=...) and URL segments (fallback)
    const filePath = req.query.path || req.params.filePath || req.params[0];

    console.log("📂 Download Request:", {
      query_path: req.query.path,
      param_filePath: req.params.filePath,
      final_filePath: filePath
    });

    if (!filePath) {
      return res.status(400).json({ message: "No file path provided" });
    }

    // Safety check & path normalization
    // 1. Convert backslashes to forward slashes
    let normalizedPath = filePath.replace(/\\/g, "/");

    // 2. Resolve the absolute path
    // If it already starts with uploads/, we resolve relative to the server root (..)
    // If it's just a filename, we might need more logic, but current DB stores relative paths.
    let absolutePath = path.isAbsolute(normalizedPath)
      ? normalizedPath
      : path.join(__dirname, "..", normalizedPath);

    // 3. Fallback: if not found, maybe the path in DB is just the filename and we need to check subfolders
    if (!fs.existsSync(absolutePath)) {
      // Try checking in documentation or voice folders if it was just the filename
      const docsPath = path.join(__dirname, "..", "uploads", "documents", path.basename(normalizedPath));
      const voicePath = path.join(__dirname, "..", "uploads", "voice", path.basename(normalizedPath));

      if (fs.existsSync(docsPath)) absolutePath = docsPath;
      else if (fs.existsSync(voicePath)) absolutePath = voicePath;
    }

    if (!fs.existsSync(absolutePath)) {
      console.error("❌ File not found after checks at:", absolutePath);
      return res.status(404).json({ message: "File not found" });
    }

    res.sendFile(absolutePath);
  } catch (err) {
    res.status(500).json({ message: "Download failed" });
  }
};
