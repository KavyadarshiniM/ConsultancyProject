const express = require("express");
const router = express.Router();
const employeeController = require("../controllers/employeeController");
;

// Apply authentication middleware to all routes



// GET - Get all stocks for employee's department
router.get("/stocks", employeeController.getDepartmentStocks);

// GET - Get single stock item details
router.get("/stocks/:id", employeeController.getStockById);

// PUT - Update only stock quantity (employees can only update quantity, not add/edit/delete items)
router.put("/stocks/:id/quantity", employeeController.updateStockQuantity);

module.exports = router;