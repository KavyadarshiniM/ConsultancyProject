const Stock = require("../models/Stock");
const User = require("../models/User");

// Get all stocks for employee's department
exports.getDepartmentStocks = async (req, res) => {
  try {
    // Get user info from request body or query params since no auth middleware
    const { userId } = req.query;
    
    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    const user = await User.findById(userId).populate("departmentId");
    
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const stocks = await Stock.find({ departmentId: user.departmentId._id })
      .populate("lastUpdatedBy", "fullName")
      .sort({ updatedAt: -1 });
    
    res.json({
      stocks,
      department: {
        _id: user.departmentId._id,
        name: user.departmentId.name
      }
    });
  } catch (error) {
    console.error("Error fetching stocks:", error);
    res.status(500).json({ message: "Failed to fetch stocks", error: error.message });
  }
};

// Update only the quantity of a stock item
exports.updateStockQuantity = async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity, remarks, userId } = req.body;

    // Validate
    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    if (quantity === undefined || quantity === null) {
      return res.status(400).json({ message: "Quantity is required" });
    }

    if (isNaN(quantity) || parseFloat(quantity) < 0) {
      return res.status(400).json({ message: "Quantity must be a non-negative number" });
    }

    // Get user to verify department access
    const user = await User.findById(userId).populate("departmentId");
    
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Find the stock item
    const stock = await Stock.findById(id).populate("departmentId");
    
    if (!stock) {
      return res.status(404).json({ message: "Stock item not found" });
    }

    // Check if user has access to this stock's department
    if (stock.departmentId._id.toString() !== user.departmentId._id.toString()) {
      return res.status(403).json({ 
        message: "Access denied. You can only update stock in your own department." 
      });
    }

    // Update only quantity and remarks
    stock.quantity = parseFloat(quantity);
    if (remarks !== undefined) {
      stock.remarks = remarks.trim();
    }
    stock.lastUpdatedBy = userId;

    await stock.save();

    const updatedStock = await Stock.findById(stock._id)
      .populate("departmentId", "name")
      .populate("lastUpdatedBy", "fullName");
    
    res.json({
      message: "Stock quantity updated successfully",
      stock: updatedStock
    });
  } catch (error) {
    console.error("Error updating stock quantity:", error);
    res.status(500).json({ message: "Failed to update stock quantity", error: error.message });
  }
};

// Get single stock item details
exports.getStockById = async (req, res) => {
  try {
    const { userId } = req.query;
    
    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    const user = await User.findById(userId).populate("departmentId");
    
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const stock = await Stock.findById(req.params.id)
      .populate("departmentId", "name")
      .populate("lastUpdatedBy", "fullName");
    
    if (!stock) {
      return res.status(404).json({ message: "Stock item not found" });
    }

    // Check if user has access to this stock's department
    if (stock.departmentId._id.toString() !== user.departmentId._id.toString()) {
      return res.status(403).json({ message: "Access denied" });
    }
    
    res.json(stock);
  } catch (error) {
    console.error("Error fetching stock:", error);
    res.status(500).json({ message: "Failed to fetch stock", error: error.message });
  }
};