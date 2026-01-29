const Document = require("../models/Document");
const ApprovedHistory = require("../models/ApprovedHistory");

exports.approveOrReject = async (req, res) => {
  try {
    const { documentId, action, adminNote } = req.body;

    if (!["approved", "rejected"].includes(action)) {
      return res.status(400).json({ message: "Invalid action" });
    }

    const document = await Document.findById(documentId);
    if (!document) {
      return res.status(404).json({ message: "Document not found" });
    }

    document.status = action;
    document.adminNote = adminNote || "";
    document.approvedBy = req.user._id;
    document.approvedAt = new Date();
    await document.save();

    await ApprovedHistory.create({
      documentId,
      action,
      adminId: req.user._id,
      adminNote
    });

    res.json({
      message: `Document ${action}`,
      document
    });
  } catch (err) {
    res.status(500).json({ message: "Approval failed" });
  }
};
