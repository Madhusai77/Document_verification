const express = require("express");
const router = express.Router();
const authenticate = require("../middleware/authentication");
const authorize = require("../middleware/authorize");
const upload = require("../middleware/upload");
const documentController = require("../controllers/document.controller");

// Letters / Contracts / Department upload doc OR voice
router.post(
  "/upload",
  authenticate,
  authorize("letters", "contracts", "department"),
  upload.single("file"),
  documentController.uploadDocumentOrVoice
);

// Get all documents
router.get(
  "/",
  authenticate,
  authorize("letters", "contracts", "department", "admin"),
  documentController.getAllDocuments
);

// Download / View document (using query param ?path=... for Express 5 compatibility)
// MUST BE BEFORE /:id to prevent collision
router.get("/download", documentController.downloadDocument);

// Get document by ID
router.get(
  "/:id",
  authenticate,
  authorize("letters", "contracts", "department", "admin"),
  documentController.getDocumentById
);

// Update document (only pending)
router.put(
  "/:id",
  authenticate,
  authorize("letters", "contracts", "department"),
  documentController.updateDocument
);



module.exports = router;
