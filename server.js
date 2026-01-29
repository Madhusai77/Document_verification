/**
 * =====================================
 * Document Approval System - Server
 * cPanel + Passenger + Localhost SAFE
 * =====================================
 */

const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

// dotenv only for LOCAL development
try {
  require("dotenv").config();
} catch (e) { }

// DB
const connectDB = require("./config/db");

// Create upload directories
["uploads", "uploads/documents", "uploads/voice"].forEach((dir) => {
  const fullPath = path.join(__dirname, dir);
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
  }
});

const app = express();

/**
 * ======================
 * Database
 * ======================
 */
connectDB();

/**
 * ======================
 * Middleware
 * ======================
 */
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://localhost:5174",
      "http://localhost:5175",
      "http://localhost:5176",
      "https://teamsubash.com",
      "https://www.teamsubash.com"
    ],
    credentials: true
  })
);

/**
 * ======================
 * Routes
 * ======================
 */
// On cPanel with PassengerBaseURI "/api", Passenger strings the prefix.
// We use a variable so it works both locally (/api) and on production (/)
const API_PREFIX = process.env.API_PREFIX || "/api";

app.use(`${API_PREFIX}/auth`, require("./routes/auth.routes"));
app.use(`${API_PREFIX}/admin`, require("./routes/admin.routes"));
app.use(`${API_PREFIX}/document`, require("./routes/document.routes"));

/**
 * ======================
 * Health Check
 * ======================
 */
app.get(API_PREFIX, async (req, res) => {
  try {
    const User = require("./models/User");
    const Document = require("./models/Document");

    res.status(200).json({
      status: "OK",
      users: await User.countDocuments({ role: { $ne: "admin" } }),
      documents: await Document.countDocuments(),
      env: process.env.NODE_ENV || "development",
      prefix: API_PREFIX
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * ======================
 * Start Server
 * ======================
 * IMPORTANT:
 * Passenger handles production
 * app.listen() only for LOCAL
 */
const PORT = process.env.PORT || 3000;

if (!process.env.PASSENGER_APP_ENV) {
  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });
}

module.exports = app;
