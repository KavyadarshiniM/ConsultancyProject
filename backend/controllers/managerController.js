const Stock = require("../models/Stock");
const User = require("../models/User");
const bcrypt = require("bcryptjs");

// ==================== STOCK MANAGEMENT ====================

// Get all stocks for manager's department
exports.getDepartmentStocks = async (req, res) => {
  try {
    const { userId } = req.query;
    
    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    const manager = await User.findById(userId).populate("departmentId");
    
    if (!manager) {
      return res.status(404).json({ message: "Manager not found" });
    }

    if (manager.role !== "manager") {
      return res.status(403).json({ message: "Access denied. Manager role required." });
    }

    const stocks = await Stock.find({ departmentId: manager.departmentId._id })
      .populate("lastUpdatedBy", "fullName")
      .sort({ updatedAt: -1 });
    
    res.json({
      stocks,
      department: {
        _id: manager.departmentId._id,
        name: manager.departmentId.name
      }
    });
  } catch (error) {
    console.error("Error fetching stocks:", error);
    res.status(500).json({ message: "Failed to fetch stocks", error: error.message });
  }
};

// Get single stock item
exports.getStockById = async (req, res) => {
  try {
    const { userId } = req.query;
    
    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    const manager = await User.findById(userId).populate("departmentId");
    
    if (!manager) {
      return res.status(404).json({ message: "Manager not found" });
    }

    if (manager.role !== "manager") {
      return res.status(403).json({ message: "Access denied. Manager role required." });
    }

    const stock = await Stock.findById(req.params.id)
      .populate("departmentId", "name")
      .populate("lastUpdatedBy", "fullName");
    
    if (!stock) {
      return res.status(404).json({ message: "Stock item not found" });
    }

    // Check if stock belongs to manager's department
    if (stock.departmentId._id.toString() !== manager.departmentId._id.toString()) {
      return res.status(403).json({ message: "Access denied" });
    }
    
    res.json(stock);
  } catch (error) {
    console.error("Error fetching stock:", error);
    res.status(500).json({ message: "Failed to fetch stock", error: error.message });
  }
};

// Add new stock item
exports.addStock = async (req, res) => {
  try {
    const { itemName, category, quantity, unit, remarks, userId } = req.body;

    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    // Validate required fields
    if (!itemName || !quantity || !unit) {
      return res.status(400).json({ 
        message: "Item name, quantity, and unit are required" 
      });
    }

    const manager = await User.findById(userId).populate("departmentId");
    
    if (!manager) {
      return res.status(404).json({ message: "Manager not found" });
    }

    if (manager.role !== "manager") {
      return res.status(403).json({ message: "Access denied. Manager role required." });
    }

    // Create new stock item
    const stock = new Stock({
      departmentId: manager.departmentId._id,
      itemName: itemName.trim(),
      category: category?.trim() || "",
      quantity: parseFloat(quantity),
      unit: unit.trim(),
      lastUpdatedBy: userId,
      remarks: remarks?.trim() || ""
    });

    await stock.save();

    const populatedStock = await Stock.findById(stock._id)
      .populate("departmentId", "name")
      .populate("lastUpdatedBy", "fullName");
    
    res.status(201).json({
      message: "Stock item added successfully",
      stock: populatedStock
    });
  } catch (error) {
    console.error("Error adding stock:", error);
    res.status(500).json({ message: "Failed to add stock", error: error.message });
  }
};

// Update stock item
exports.updateStock = async (req, res) => {
  try {
    const { id } = req.params;
    const { itemName, category, quantity, unit, remarks, userId } = req.body;

    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    const manager = await User.findById(userId).populate("departmentId");
    
    if (!manager) {
      return res.status(404).json({ message: "Manager not found" });
    }

    if (manager.role !== "manager") {
      return res.status(403).json({ message: "Access denied. Manager role required." });
    }

    const stock = await Stock.findById(id).populate("departmentId");
    
    if (!stock) {
      return res.status(404).json({ message: "Stock item not found" });
    }

    // Check if stock belongs to manager's department
    if (stock.departmentId._id.toString() !== manager.departmentId._id.toString()) {
      return res.status(403).json({ 
        message: "Access denied. You can only update stock in your own department." 
      });
    }

    // Update fields
    if (itemName !== undefined) stock.itemName = itemName.trim();
    if (category !== undefined) stock.category = category.trim();
    if (quantity !== undefined) stock.quantity = parseFloat(quantity);
    if (unit !== undefined) stock.unit = unit.trim();
    if (remarks !== undefined) stock.remarks = remarks.trim();
    stock.lastUpdatedBy = userId;

    await stock.save();

    const updatedStock = await Stock.findById(stock._id)
      .populate("departmentId", "name")
      .populate("lastUpdatedBy", "fullName");
    
    res.json({
      message: "Stock item updated successfully",
      stock: updatedStock
    });
  } catch (error) {
    console.error("Error updating stock:", error);
    res.status(500).json({ message: "Failed to update stock", error: error.message });
  }
};

// Delete stock item
exports.deleteStock = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.query;

    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    const manager = await User.findById(userId).populate("departmentId");
    
    if (!manager) {
      return res.status(404).json({ message: "Manager not found" });
    }

    if (manager.role !== "manager") {
      return res.status(403).json({ message: "Access denied. Manager role required." });
    }

    const stock = await Stock.findById(id).populate("departmentId");
    
    if (!stock) {
      return res.status(404).json({ message: "Stock item not found" });
    }

    // Check if stock belongs to manager's department
    if (stock.departmentId._id.toString() !== manager.departmentId._id.toString()) {
      return res.status(403).json({ 
        message: "Access denied. You can only delete stock in your own department." 
      });
    }

    await Stock.findByIdAndDelete(id);
    
    res.json({
      message: "Stock item deleted successfully"
    });
  } catch (error) {
    console.error("Error deleting stock:", error);
    res.status(500).json({ message: "Failed to delete stock", error: error.message });
  }
};

// ==================== EMPLOYEE MANAGEMENT ====================

// Get all employees in manager's department
exports.getDepartmentEmployees = async (req, res) => {
  try {
    const { userId } = req.query;
    
    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    const manager = await User.findById(userId).populate("departmentId");
    
    if (!manager) {
      return res.status(404).json({ message: "Manager not found" });
    }

    if (manager.role !== "manager") {
      return res.status(403).json({ message: "Access denied. Manager role required." });
    }

    const employees = await User.find({ 
      departmentId: manager.departmentId._id,
      role: "employee"
    })
      .select("-password")
      .populate("departmentId", "name")
      .sort({ createdAt: -1 });
    
    res.json({
      employees,
      department: {
        _id: manager.departmentId._id,
        name: manager.departmentId.name
      }
    });
  } catch (error) {
    console.error("Error fetching employees:", error);
    res.status(500).json({ message: "Failed to fetch employees", error: error.message });
  }
};

// Get single employee details
exports.getEmployeeById = async (req, res) => {
  try {
    const { userId } = req.query;
    
    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    const manager = await User.findById(userId).populate("departmentId");
    
    if (!manager) {
      return res.status(404).json({ message: "Manager not found" });
    }

    if (manager.role !== "manager") {
      return res.status(403).json({ message: "Access denied. Manager role required." });
    }

    const employee = await User.findById(req.params.id)
      .select("-password")
      .populate("departmentId", "name");
    
    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    // Check if employee belongs to manager's department
    if (employee.departmentId._id.toString() !== manager.departmentId._id.toString()) {
      return res.status(403).json({ message: "Access denied" });
    }
    
    res.json(employee);
  } catch (error) {
    console.error("Error fetching employee:", error);
    res.status(500).json({ message: "Failed to fetch employee", error: error.message });
  }
};

// Add new employee to department
exports.addEmployee = async (req, res) => {
  try {
    const { fullName, email, password, userId } = req.body;

    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    // Validate required fields
    if (!fullName || !email || !password) {
      return res.status(400).json({ 
        message: "Full name, email, and password are required" 
      });
    }

    const manager = await User.findById(userId).populate("departmentId");
    
    if (!manager) {
      return res.status(404).json({ message: "Manager not found" });
    }

    if (manager.role !== "manager") {
      return res.status(403).json({ message: "Access denied. Manager role required." });
    }

    // Check if email already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ message: "Email already exists" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new employee
    const employee = new User({
      fullName: fullName.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      role: "employee",
      departmentId: manager.departmentId._id,
      isActive: true
    });

    await employee.save();

    const populatedEmployee = await User.findById(employee._id)
      .select("-password")
      .populate("departmentId", "name");
    
    res.status(201).json({
      message: "Employee added successfully",
      employee: populatedEmployee
    });
  } catch (error) {
    console.error("Error adding employee:", error);
    res.status(500).json({ message: "Failed to add employee", error: error.message });
  }
};

// Update employee details
exports.updateEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const { fullName, email, isActive, userId } = req.body;

    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    const manager = await User.findById(userId).populate("departmentId");
    
    if (!manager) {
      return res.status(404).json({ message: "Manager not found" });
    }

    if (manager.role !== "manager") {
      return res.status(403).json({ message: "Access denied. Manager role required." });
    }

    const employee = await User.findById(id).populate("departmentId");
    
    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    // Check if employee belongs to manager's department
    if (employee.departmentId._id.toString() !== manager.departmentId._id.toString()) {
      return res.status(403).json({ 
        message: "Access denied. You can only update employees in your own department." 
      });
    }

    // Prevent updating manager or admin accounts
    if (employee.role !== "employee") {
      return res.status(403).json({ 
        message: "Cannot update manager or admin accounts" 
      });
    }

    // Check if email is being changed and if it already exists
    if (email && email.toLowerCase() !== employee.email) {
      const existingUser = await User.findOne({ email: email.toLowerCase() });
      if (existingUser) {
        return res.status(400).json({ message: "Email already exists" });
      }
      employee.email = email.toLowerCase().trim();
    }

    // Update fields
    if (fullName !== undefined) employee.fullName = fullName.trim();
    if (isActive !== undefined) employee.isActive = isActive;

    await employee.save();

    const updatedEmployee = await User.findById(employee._id)
      .select("-password")
      .populate("departmentId", "name");
    
    res.json({
      message: "Employee updated successfully",
      employee: updatedEmployee
    });
  } catch (error) {
    console.error("Error updating employee:", error);
    res.status(500).json({ message: "Failed to update employee", error: error.message });
  }
};

// Delete employee
exports.deleteEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.query;

    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    const manager = await User.findById(userId).populate("departmentId");
    
    if (!manager) {
      return res.status(404).json({ message: "Manager not found" });
    }

    if (manager.role !== "manager") {
      return res.status(403).json({ message: "Access denied. Manager role required." });
    }

    const employee = await User.findById(id).populate("departmentId");
    
    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    // Check if employee belongs to manager's department
    if (employee.departmentId._id.toString() !== manager.departmentId._id.toString()) {
      return res.status(403).json({ 
        message: "Access denied. You can only delete employees in your own department." 
      });
    }

    // Prevent deleting manager or admin accounts
    if (employee.role !== "employee") {
      return res.status(403).json({ 
        message: "Cannot delete manager or admin accounts" 
      });
    }

    await User.findByIdAndDelete(id);
    
    res.json({
      message: "Employee deleted successfully"
    });
  } catch (error) {
    console.error("Error deleting employee:", error);
    res.status(500).json({ message: "Failed to delete employee", error: error.message });
  }
};