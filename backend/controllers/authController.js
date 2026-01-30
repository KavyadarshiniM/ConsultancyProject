const User = require("../models/User");

// REGISTER (admin / manager / employee)
exports.register = async (req, res) => {
  try {
    const { fullName, email, password, role, departmentId } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const user = new User({
      fullName,
      email,
      password,
      role,
      departmentId
    });

    await user.save();

    res.status(201).json({
      message: "User registered successfully"
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ 
      message: "Registration failed",
      error: error.message 
    });
  }
};

// LOGIN (all roles)
exports.login = async (req, res) => {
  try {
    console.log("Login attempt:", req.body);
    
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email, isActive: true }).populate("departmentId");
    
    console.log("User found:", user ? "Yes" : "No");
    
    if (!user) {
      return res.status(404).json({ message: "User not found or inactive" });
    }

    if (user.password !== password) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // Send user details to frontend
    res.status(200).json({
      message: "Login successful",
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        departmentId: user.departmentId
      }
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ 
      message: "Login failed",
      error: error.message 
    });
  }
};