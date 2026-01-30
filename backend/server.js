const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Database connection
mongoose
  .connect("mongodb://127.0.0.1:27017/sakthi_infra_db")
  .then(() => {
    console.log("MongoDB connected");
    
    // ⭐ Load models AFTER connection is established
    require("./models/Department");
    require("./models/User");
    require("./models/Stock");
    
    // Load routes AFTER models
    const authRoutes = require("./routes/authRoutes");
    const employeeRoutes = require("./routes/employeeRoutes"); 
    const managerRoutes = require("./routes/managerRoutes");
    const adminRoutes = require("./routes/adminRoutes");
    
    app.use("/api/auth", authRoutes);
    app.use("/api/employee", employeeRoutes);  // ← ADDED
    app.use("/api/manager", managerRoutes);
    app.use("/api/admin", adminRoutes);
    
    console.log("Models and routes loaded successfully");
  })
  .catch((err) => console.log("MongoDB connection error:", err));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Server error:", err);
  res.status(500).json({ 
    message: "Internal server error", 
    error: err.message 
  });
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});