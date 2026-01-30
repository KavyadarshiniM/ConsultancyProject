const express = require("express");
const router = express.Router();
const managerController = require("../controllers/managerController");

// Apply authentication middleware to all routes (when implemented)
// router.use(authMiddleware);

// ==================== STOCK ROUTES ====================

// GET - Get all stocks for manager's department
router.get("/stocks", managerController.getDepartmentStocks);

// GET - Get single stock item details
router.get("/stocks/:id", managerController.getStockById);

// POST - Add new stock item
router.post("/stocks", managerController.addStock);

// PUT - Update stock item (full update)
router.put("/stocks/:id", managerController.updateStock);

// DELETE - Delete stock item
router.delete("/stocks/:id", managerController.deleteStock);

// ==================== EMPLOYEE ROUTES ====================

// GET - Get all employees in manager's department
router.get("/employees", managerController.getDepartmentEmployees);

// GET - Get single employee details
router.get("/employees/:id", managerController.getEmployeeById);

// POST - Add new employee to department
router.post("/employees", managerController.addEmployee);

// PUT - Update employee details
router.put("/employees/:id", managerController.updateEmployee);

// DELETE - Delete employee
router.delete("/employees/:id", managerController.deleteEmployee);

module.exports = router;