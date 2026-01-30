const express = require("express");
const router = express.Router();
const adminController = require("../controllers/adminController");

// ==================== DASHBOARD ====================
router.get("/dashboard/stats", adminController.getDashboardStats);

// ==================== DEPARTMENT MANAGEMENT ====================
router.get("/departments", adminController.getAllDepartments);
router.post("/departments", adminController.createDepartment);
router.put("/departments/:departmentId", adminController.updateDepartment);
router.delete("/departments/:departmentId", adminController.deleteDepartment);

// ==================== USER MANAGEMENT ====================
router.get("/users", adminController.getAllUsers);
router.post("/users", adminController.createUser);
router.put("/users/:userId", adminController.updateUser);
router.delete("/users/:userId", adminController.deleteUser);

// ==================== STOCK MANAGEMENT ====================
router.get("/stocks", adminController.getAllStocks);
router.post("/stocks", adminController.createStock);
router.put("/stocks/:stockId", adminController.updateStock);
router.delete("/stocks/:stockId", adminController.deleteStock);

// ==================== REPORTS & ANALYTICS ====================
router.get("/reports/departments", adminController.getDepartmentReport);
router.get("/reports/stock-summary", adminController.getStockSummaryReport);
router.get("/reports/low-stock", adminController.getLowStockAlerts);

module.exports = router;