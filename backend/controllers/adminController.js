const User = require("../models/User");
const Department = require("../models/Department");
const Stock = require("../models/Stock");
const bcrypt = require("bcryptjs");

// ==================== DASHBOARD ANALYTICS ====================

// Get comprehensive dashboard statistics
exports.getDashboardStats = async (req, res) => {
  try {
    // Count statistics
    const totalDepartments = await Department.countDocuments({ isActive: true });
    const totalUsers = await User.countDocuments({ isActive: true });
    const totalManagers = await User.countDocuments({ role: "manager", isActive: true });
    const totalEmployees = await User.countDocuments({ role: "employee", isActive: true });
    const totalStockItems = await Stock.countDocuments();

    // Department-wise statistics
    const departmentStats = await Department.aggregate([
      { $match: { isActive: true } },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "departmentId",
          as: "employees"
        }
      },
      {
        $lookup: {
          from: "stocks",
          localField: "_id",
          foreignField: "departmentId",
          as: "stocks"
        }
      },
      {
        $project: {
          name: 1,
          employeeCount: { $size: "$employees" },
          stockItemCount: { $size: "$stocks" },
          totalStockValue: { $sum: "$stocks.quantity" }
        }
      }
    ]);

    // Recent activities
    const recentStockUpdates = await Stock.find()
      .populate("departmentId", "name")
      .populate("lastUpdatedBy", "fullName email")
      .sort({ updatedAt: -1 })
      .limit(10);

    const recentUsers = await User.find()
      .populate("departmentId", "name")
      .select("-password")
      .sort({ createdAt: -1 })
      .limit(10);

    // Stock category distribution
    const stockByCategory = await Stock.aggregate([
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 },
          totalQuantity: { $sum: "$quantity" }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        overview: {
          totalDepartments,
          totalUsers,
          totalManagers,
          totalEmployees,
          totalStockItems
        },
        departmentStats,
        recentStockUpdates,
        recentUsers,
        stockByCategory
      }
    });
  } catch (error) {
    console.error("Get dashboard stats error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard statistics",
      error: error.message
    });
  }
};

// ==================== DEPARTMENT MANAGEMENT ====================

// Get all departments with detailed information
exports.getAllDepartments = async (req, res) => {
  try {
    const departments = await Department.find()
      .populate("managerId", "fullName email")
      .sort({ name: 1 });

    // Get employee count and stock count for each department
    const departmentsWithStats = await Promise.all(
      departments.map(async (dept) => {
        const employeeCount = await User.countDocuments({ 
          departmentId: dept._id,
          isActive: true 
        });
        const stockCount = await Stock.countDocuments({ 
          departmentId: dept._id 
        });

        return {
          ...dept.toObject(),
          employeeCount,
          stockCount
        };
      })
    );

    res.status(200).json({
      success: true,
      data: departmentsWithStats
    });
  } catch (error) {
    console.error("Get all departments error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch departments",
      error: error.message
    });
  }
};

// Create a new department
exports.createDepartment = async (req, res) => {
  try {
    const { name, description, managerId } = req.body;

    // Check if department name already exists
    const existingDept = await Department.findOne({ name });
    if (existingDept) {
      return res.status(400).json({
        success: false,
        message: "Department with this name already exists"
      });
    }

    // If managerId is provided, verify the user exists and is a manager
    if (managerId) {
      const manager = await User.findById(managerId);
      if (!manager) {
        return res.status(404).json({
          success: false,
          message: "Manager not found"
        });
      }
      if (manager.role !== "manager") {
        return res.status(400).json({
          success: false,
          message: "Selected user is not a manager"
        });
      }
    }

    const department = await Department.create({
      name,
      description,
      managerId: managerId || null
    });

    res.status(201).json({
      success: true,
      message: "Department created successfully",
      data: department
    });
  } catch (error) {
    console.error("Create department error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create department",
      error: error.message
    });
  }
};

// Update a department
exports.updateDepartment = async (req, res) => {
  try {
    const { departmentId } = req.params;
    const { name, description, managerId, isActive } = req.body;

    const department = await Department.findById(departmentId);
    if (!department) {
      return res.status(404).json({
        success: false,
        message: "Department not found"
      });
    }

    // Check if new name conflicts with existing department
    if (name && name !== department.name) {
      const existingDept = await Department.findOne({ name });
      if (existingDept) {
        return res.status(400).json({
          success: false,
          message: "Department with this name already exists"
        });
      }
    }

    // If managerId is being updated, verify the user
    if (managerId !== undefined && managerId !== null) {
      const manager = await User.findById(managerId);
      if (!manager) {
        return res.status(404).json({
          success: false,
          message: "Manager not found"
        });
      }
      if (manager.role !== "manager") {
        return res.status(400).json({
          success: false,
          message: "Selected user is not a manager"
        });
      }
    }

    // Update fields
    if (name) department.name = name;
    if (description !== undefined) department.description = description;
    if (managerId !== undefined) department.managerId = managerId;
    if (isActive !== undefined) department.isActive = isActive;

    await department.save();

    res.status(200).json({
      success: true,
      message: "Department updated successfully",
      data: department
    });
  } catch (error) {
    console.error("Update department error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update department",
      error: error.message
    });
  }
};

// Delete a department (soft delete)
exports.deleteDepartment = async (req, res) => {
  try {
    const { departmentId } = req.params;

    const department = await Department.findById(departmentId);
    if (!department) {
      return res.status(404).json({
        success: false,
        message: "Department not found"
      });
    }

    // Check if department has active users
    const activeUsers = await User.countDocuments({
      departmentId,
      isActive: true
    });

    if (activeUsers > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete department with ${activeUsers} active users. Please reassign or deactivate users first.`
      });
    }

    // Soft delete
    department.isActive = false;
    await department.save();

    res.status(200).json({
      success: true,
      message: "Department deactivated successfully"
    });
  } catch (error) {
    console.error("Delete department error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete department",
      error: error.message
    });
  }
};

// ==================== USER MANAGEMENT ====================

// Get all users (employees, managers, admins)
exports.getAllUsers = async (req, res) => {
  try {
    const { role, departmentId, isActive } = req.query;

    // Build filter
    const filter = {};
    if (role) filter.role = role;
    if (departmentId) filter.departmentId = departmentId;
    if (isActive !== undefined) filter.isActive = isActive === "true";

    const users = await User.find(filter)
      .populate("departmentId", "name")
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: users
    });
  } catch (error) {
    console.error("Get all users error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch users",
      error: error.message
    });
  }
};

// Create a new user (employee/manager/admin)
exports.createUser = async (req, res) => {
  try {
    const { fullName, email, password, role, departmentId } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User with this email already exists"
      });
    }

    // Verify department exists
    const department = await Department.findById(departmentId);
    if (!department) {
      return res.status(404).json({
        success: false,
        message: "Department not found"
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await User.create({
      fullName,
      email,
      password: hashedPassword,
      role: role || "employee",
      departmentId
    });

    // Remove password from response
    const userResponse = user.toObject();
    delete userResponse.password;

    res.status(201).json({
      success: true,
      message: "User created successfully",
      data: userResponse
    });
  } catch (error) {
    console.error("Create user error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create user",
      error: error.message
    });
  }
};

// Update a user
exports.updateUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { fullName, email, password, role, departmentId, isActive } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    // Check email uniqueness if being changed
    if (email && email !== user.email) {
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: "Email already in use"
        });
      }
    }

    // Verify department if being changed
    if (departmentId && departmentId !== user.departmentId.toString()) {
      const department = await Department.findById(departmentId);
      if (!department) {
        return res.status(404).json({
          success: false,
          message: "Department not found"
        });
      }
    }

    // Update fields
    if (fullName) user.fullName = fullName;
    if (email) user.email = email;
    if (password) user.password = await bcrypt.hash(password, 10);
    if (role) user.role = role;
    if (departmentId) user.departmentId = departmentId;
    if (isActive !== undefined) user.isActive = isActive;

    await user.save();

    // Remove password from response
    const userResponse = user.toObject();
    delete userResponse.password;

    res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: userResponse
    });
  } catch (error) {
    console.error("Update user error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update user",
      error: error.message
    });
  }
};

// Delete a user (soft delete)
exports.deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    // Soft delete
    user.isActive = false;
    await user.save();

    res.status(200).json({
      success: true,
      message: "User deactivated successfully"
    });
  } catch (error) {
    console.error("Delete user error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete user",
      error: error.message
    });
  }
};

// ==================== STOCK MANAGEMENT ====================

// Get all stocks across all departments
exports.getAllStocks = async (req, res) => {
  try {
    const { departmentId, category } = req.query;

    // Build filter
    const filter = {};
    if (departmentId) filter.departmentId = departmentId;
    if (category && category !== "all") filter.category = category;

    const stocks = await Stock.find(filter)
      .populate("departmentId", "name")
      .populate("lastUpdatedBy", "fullName email")
      .sort({ updatedAt: -1 });

    res.status(200).json({
      success: true,
      data: stocks
    });
  } catch (error) {
    console.error("Get all stocks error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch stocks",
      error: error.message
    });
  }
};

// Create a stock item for any department
exports.createStock = async (req, res) => {
  try {
    const { departmentId, itemName, category, quantity, unit, remarks } = req.body;

    // Verify department exists
    const department = await Department.findById(departmentId);
    if (!department) {
      return res.status(404).json({
        success: false,
        message: "Department not found"
      });
    }

    const stock = await Stock.create({
      departmentId,
      itemName,
      category,
      quantity,
      unit,
      remarks
    });

    const populatedStock = await Stock.findById(stock._id)
      .populate("departmentId", "name")
      .populate("lastUpdatedBy", "fullName email");

    res.status(201).json({
      success: true,
      message: "Stock item created successfully",
      data: populatedStock
    });
  } catch (error) {
    console.error("Create stock error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create stock item",
      error: error.message
    });
  }
};

// Update a stock item
exports.updateStock = async (req, res) => {
  try {
    const { stockId } = req.params;
    const { itemName, category, quantity, unit, remarks, departmentId } = req.body;

    const stock = await Stock.findById(stockId);
    if (!stock) {
      return res.status(404).json({
        success: false,
        message: "Stock item not found"
      });
    }

    // Verify department if being changed
    if (departmentId && departmentId !== stock.departmentId.toString()) {
      const department = await Department.findById(departmentId);
      if (!department) {
        return res.status(404).json({
          success: false,
          message: "Department not found"
        });
      }
    }

    // Update fields
    if (itemName) stock.itemName = itemName;
    if (category) stock.category = category;
    if (quantity !== undefined) stock.quantity = quantity;
    if (unit) stock.unit = unit;
    if (remarks !== undefined) stock.remarks = remarks;
    if (departmentId) stock.departmentId = departmentId;

    await stock.save();

    const populatedStock = await Stock.findById(stock._id)
      .populate("departmentId", "name")
      .populate("lastUpdatedBy", "fullName email");

    res.status(200).json({
      success: true,
      message: "Stock item updated successfully",
      data: populatedStock
    });
  } catch (error) {
    console.error("Update stock error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update stock item",
      error: error.message
    });
  }
};

// Delete a stock item
exports.deleteStock = async (req, res) => {
  try {
    const { stockId } = req.params;

    const stock = await Stock.findByIdAndDelete(stockId);
    if (!stock) {
      return res.status(404).json({
        success: false,
        message: "Stock item not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Stock item deleted successfully"
    });
  } catch (error) {
    console.error("Delete stock error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete stock item",
      error: error.message
    });
  }
};

// ==================== REPORTS & ANALYTICS ====================

// Generate department-wise report
exports.getDepartmentReport = async (req, res) => {
  try {
    const report = await Department.aggregate([
      { $match: { isActive: true } },
      {
        $lookup: {
          from: "users",
          let: { deptId: "$_id" },
          pipeline: [
            { $match: { $expr: { $eq: ["$departmentId", "$$deptId"] } } },
            { $group: { 
              _id: "$role", 
              count: { $sum: 1 } 
            }}
          ],
          as: "usersByRole"
        }
      },
      {
        $lookup: {
          from: "stocks",
          let: { deptId: "$_id" },
          pipeline: [
            { $match: { $expr: { $eq: ["$departmentId", "$$deptId"] } } },
            { $group: { 
              _id: "$category", 
              count: { $sum: 1 },
              totalQuantity: { $sum: "$quantity" }
            }}
          ],
          as: "stocksByCategory"
        }
      },
      {
        $project: {
          name: 1,
          description: 1,
          usersByRole: 1,
          stocksByCategory: 1,
          totalEmployees: { $size: "$usersByRole" },
          totalStockItems: { $size: "$stocksByCategory" }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: report
    });
  } catch (error) {
    console.error("Get department report error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to generate department report",
      error: error.message
    });
  }
};

// Generate stock summary report
exports.getStockSummaryReport = async (req, res) => {
  try {
    const summary = await Stock.aggregate([
      {
        $group: {
          _id: {
            department: "$departmentId",
            category: "$category"
          },
          totalItems: { $sum: 1 },
          totalQuantity: { $sum: "$quantity" },
          items: { 
            $push: {
              itemName: "$itemName",
              quantity: "$quantity",
              unit: "$unit"
            }
          }
        }
      },
      {
        $lookup: {
          from: "departments",
          localField: "_id.department",
          foreignField: "_id",
          as: "departmentInfo"
        }
      },
      {
        $unwind: "$departmentInfo"
      },
      {
        $project: {
          department: "$departmentInfo.name",
          category: "$_id.category",
          totalItems: 1,
          totalQuantity: 1,
          items: 1
        }
      },
      {
        $sort: { department: 1, category: 1 }
      }
    ]);

    res.status(200).json({
      success: true,
      data: summary
    });
  } catch (error) {
    console.error("Get stock summary error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to generate stock summary",
      error: error.message
    });
  }
};

// Get low stock alerts (items below threshold)
exports.getLowStockAlerts = async (req, res) => {
  try {
    const threshold = parseInt(req.query.threshold) || 10;

    const lowStockItems = await Stock.find({
      quantity: { $lte: threshold }
    })
      .populate("departmentId", "name")
      .populate("lastUpdatedBy", "fullName email")
      .sort({ quantity: 1 });

    res.status(200).json({
      success: true,
      data: {
        threshold,
        count: lowStockItems.length,
        items: lowStockItems
      }
    });
  } catch (error) {
    console.error("Get low stock alerts error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch low stock alerts",
      error: error.message
    });
  }
};

module.exports = exports;