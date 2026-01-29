const express = require("express");
const router = express.Router();

const authenticate = require("../middleware/authentication");
const authorize = require("../middleware/authorize");
const adminController = require("../controllers/admin.controller");
const adminApprovalController = require("../controllers/adminApproval.controller");

router.post(
  "/create-user",
  authenticate,
  authorize("admin"),
  adminController.createUser
);



// Get all users
router.get(
  "/users",
  authenticate,
  authorize("admin"),
  adminController.getAllUsers
);

// Get user by ID
router.get(
  "/users/:id",
  authenticate,
  authorize("admin"),
  adminController.getUserById
);

// Update user
router.put(
  "/users/:id",
  authenticate,
  authorize("admin"),
  adminController.updateUser
);


router.post(
  "/approve-reject",
  authenticate,
  authorize("admin"),
  adminApprovalController.approveOrReject 
);
module.exports = router;
