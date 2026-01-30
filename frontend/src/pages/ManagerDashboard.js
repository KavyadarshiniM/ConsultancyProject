import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  getDepartmentStocks,
  addStock,
  updateStock,
  deleteStock,
  getDepartmentEmployees,
  addEmployee,
  updateEmployee,
  deleteEmployee
} from "../services/managerService";
import "./ManagerDashboard.css";

const ManagerDashboard = ({ user: propUser, onLogout: propOnLogout }) => {
  const navigate = useNavigate();
  const [user, setUser] = useState(propUser || null);
  const [activeTab, setActiveTab] = useState("stocks");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  // Stock states
  const [stocks, setStocks] = useState([]);
  const [department, setDepartment] = useState(null);
  const [showStockModal, setShowStockModal] = useState(false);
  const [editingStock, setEditingStock] = useState(null);
  const [stockForm, setStockForm] = useState({
    itemName: "",
    category: "",
    quantity: "",
    unit: "",
    remarks: ""
  });

  // Employee states
  const [employees, setEmployees] = useState([]);
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [employeeForm, setEmployeeForm] = useState({
    fullName: "",
    email: "",
    password: "",
    isActive: true
  });

  // Search and filter
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All Categories");

  // Authentication check on component mount (only if user prop is not provided)
  useEffect(() => {
    if (!propUser) {
      const userData = localStorage.getItem("user");
      if (!userData) {
        navigate("/");
        return;
      }
      
      try {
        const parsedUser = JSON.parse(userData);
        
        // Verify user is a manager
        if (parsedUser.role !== "manager") {
          localStorage.removeItem("user");
          navigate("/");
          return;
        }
        
        setUser(parsedUser);
      } catch (error) {
        console.error("Error parsing user data:", error);
        localStorage.removeItem("user");
        navigate("/");
      }
    }
  }, [navigate, propUser]);

  useEffect(() => {
    if (user && activeTab === "stocks") {
      fetchStocks();
    } else if (user && activeTab === "employees") {
      fetchEmployees();
    }
  }, [activeTab, user]);

  // Handle logout - support both prop callback and internal navigation
  const handleLogout = () => {
    // Clear localStorage
    localStorage.removeItem("user");
    
    // If parent component provided onLogout callback, use it
    if (propOnLogout) {
      propOnLogout();
    } else {
      // Otherwise, navigate directly
      navigate("/", { replace: true });
    }
  };

  // ==================== STOCK FUNCTIONS ====================

  const fetchStocks = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getDepartmentStocks();
      setStocks(response.data.stocks);
      setDepartment(response.data.department);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load stock data");
    } finally {
      setLoading(false);
    }
  };

  const handleStockFormChange = (e) => {
    const { name, value } = e.target;
    setStockForm(prev => ({ ...prev, [name]: value }));
  };

  const openAddStockModal = () => {
    setEditingStock(null);
    setStockForm({
      itemName: "",
      category: "",
      quantity: "",
      unit: "",
      remarks: ""
    });
    setShowStockModal(true);
  };

  const openEditStockModal = (stock) => {
    setEditingStock(stock);
    setStockForm({
      itemName: stock.itemName,
      category: stock.category || "",
      quantity: stock.quantity,
      unit: stock.unit,
      remarks: stock.remarks || ""
    });
    setShowStockModal(true);
  };

  const handleStockSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (editingStock) {
        await updateStock(editingStock._id, stockForm);
        setSuccessMessage("Stock item updated successfully!");
      } else {
        await addStock(stockForm);
        setSuccessMessage("Stock item added successfully!");
      }
      setShowStockModal(false);
      fetchStocks();
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save stock item");
      setTimeout(() => setError(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteStock = async (stockId) => {
    if (!window.confirm("Are you sure you want to delete this stock item?")) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await deleteStock(stockId);
      setSuccessMessage("Stock item deleted successfully!");
      fetchStocks();
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete stock item");
      setTimeout(() => setError(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  // ==================== EMPLOYEE FUNCTIONS ====================

  const fetchEmployees = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getDepartmentEmployees();
      setEmployees(response.data.employees);
      setDepartment(response.data.department);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load employee data");
    } finally {
      setLoading(false);
    }
  };

  const handleEmployeeFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEmployeeForm(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const openAddEmployeeModal = () => {
    setEditingEmployee(null);
    setEmployeeForm({
      fullName: "",
      email: "",
      password: "",
      isActive: true
    });
    setShowEmployeeModal(true);
  };

  const openEditEmployeeModal = (employee) => {
    setEditingEmployee(employee);
    setEmployeeForm({
      fullName: employee.fullName,
      email: employee.email,
      password: "", // Don't show password when editing
      isActive: employee.isActive
    });
    setShowEmployeeModal(true);
  };

  const handleEmployeeSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (editingEmployee) {
        // When editing, don't send password if it's empty
        const updateData = { ...employeeForm };
        if (!updateData.password) {
          delete updateData.password;
        }
        await updateEmployee(editingEmployee._id, updateData);
        setSuccessMessage("Employee updated successfully!");
      } else {
        await addEmployee(employeeForm);
        setSuccessMessage("Employee added successfully!");
      }
      setShowEmployeeModal(false);
      fetchEmployees();
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save employee");
      setTimeout(() => setError(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteEmployee = async (employeeId) => {
    if (!window.confirm("Are you sure you want to delete this employee?")) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await deleteEmployee(employeeId);
      setSuccessMessage("Employee deleted successfully!");
      fetchEmployees();
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete employee");
      setTimeout(() => setError(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  // ==================== FILTER FUNCTIONS ====================

  const getFilteredStocks = () => {
    return stocks.filter(stock => {
      const matchesSearch = stock.itemName.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = categoryFilter === "All Categories" || stock.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  };

  const getFilteredEmployees = () => {
    return employees.filter(employee => {
      const matchesSearch = 
        employee.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        employee.email.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesSearch;
    });
  };

  // Auto-hide messages after 3 seconds
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  // Don't render until user is verified
  if (!user) {
    return null;
  }

  return (
    <div className="manager-dashboard">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-content">
          <h1>Sakthi Infra Tex - Manager Portal</h1>
          <div className="user-info">
            <span>{user.fullName} ({user.role})</span>
            <button onClick={handleLogout} className="logout-btn">
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="dashboard-main">
        <div className="dashboard-title">
          <h2>Manager Dashboard</h2>
          <p className="department-name">
            Department: {department?.name || user.departmentId?.name || "Loading..."}
          </p>
        </div>

        {/* Tabs */}
        <div className="tabs">
          <button
            onClick={() => setActiveTab("stocks")}
            className={`tab-btn ${activeTab === "stocks" ? "active" : ""}`}
          >
            Stock Management
          </button>
          <button
            onClick={() => setActiveTab("employees")}
            className={`tab-btn ${activeTab === "employees" ? "active" : ""}`}
          >
            Employee Management
          </button>
        </div>

        {/* Alert Messages */}
        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}
        {successMessage && (
          <div className="alert alert-success">
            {successMessage}
          </div>
        )}

        {/* Stock Management Tab */}
        {activeTab === "stocks" && (
          <div className="tab-content">
            <div className="controls-bar">
              <input
                type="text"
                placeholder="Search by item name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="category-select"
              >
                <option value="All Categories">All Categories</option>
                <option value="Raw Material">Raw Material</option>
                <option value="Semi-Finished">Semi-Finished</option>
                <option value="Finished Goods">Finished Goods</option>
              </select>
              <button onClick={openAddStockModal} className="add-btn">
                + Add Stock
              </button>
            </div>

            {loading ? (
              <div className="loading">Loading...</div>
            ) : (
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Item Name</th>
                      <th>Category</th>
                      <th>Quantity</th>
                      <th>Unit</th>
                      <th>Remarks</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {getFilteredStocks().length === 0 ? (
                      <tr>
                        <td colSpan="6" className="no-data">
                          No stock items found
                        </td>
                      </tr>
                    ) : (
                      getFilteredStocks().map(stock => (
                        <tr key={stock._id}>
                          <td>{stock.itemName}</td>
                          <td>{stock.category || "-"}</td>
                          <td><strong>{stock.quantity}</strong></td>
                          <td>{stock.unit}</td>
                          <td>{stock.remarks || "-"}</td>
                          <td className="actions">
                            <button
                              onClick={() => openEditStockModal(stock)}
                              className="edit-btn"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteStock(stock._id)}
                              className="delete-btn"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Employee Management Tab */}
        {activeTab === "employees" && (
          <div className="tab-content">
            <div className="controls-bar">
              <input
                type="text"
                placeholder="Search by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
              <button onClick={openAddEmployeeModal} className="add-btn">
                + Add Employee
              </button>
            </div>

            {loading ? (
              <div className="loading">Loading...</div>
            ) : (
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Full Name</th>
                      <th>Email</th>
                      <th>Department</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {getFilteredEmployees().length === 0 ? (
                      <tr>
                        <td colSpan="5" className="no-data">
                          No employees found
                        </td>
                      </tr>
                    ) : (
                      getFilteredEmployees().map(employee => (
                        <tr key={employee._id}>
                          <td>{employee.fullName}</td>
                          <td>{employee.email}</td>
                          <td>{employee.departmentId?.name || "-"}</td>
                          <td>
                            <span className={`status ${employee.isActive ? "active" : "inactive"}`}>
                              {employee.isActive ? "Active" : "Inactive"}
                            </span>
                          </td>
                          <td className="actions">
                            <button
                              onClick={() => openEditEmployeeModal(employee)}
                              className="edit-btn"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteEmployee(employee._id)}
                              className="delete-btn"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Stock Modal */}
      {showStockModal && (
        <div className="modal-overlay" onClick={() => setShowStockModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingStock ? "Edit Stock Item" : "Add Stock Item"}</h3>
              <button className="close-btn" onClick={() => setShowStockModal(false)}>
                ×
              </button>
            </div>
            <form onSubmit={handleStockSubmit} className="modal-form">
              <div className="form-group">
                <label>Item Name *</label>
                <input
                  type="text"
                  name="itemName"
                  value={stockForm.itemName}
                  onChange={handleStockFormChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Category</label>
                <input
                  type="text"
                  name="category"
                  value={stockForm.category}
                  onChange={handleStockFormChange}
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Quantity *</label>
                  <input
                    type="number"
                    name="quantity"
                    value={stockForm.quantity}
                    onChange={handleStockFormChange}
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Unit *</label>
                  <input
                    type="text"
                    name="unit"
                    value={stockForm.unit}
                    onChange={handleStockFormChange}
                    placeholder="kg, pcs, meters"
                    required
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Remarks</label>
                <textarea
                  name="remarks"
                  value={stockForm.remarks}
                  onChange={handleStockFormChange}
                  rows="3"
                />
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => setShowStockModal(false)} className="cancel-btn">
                  Cancel
                </button>
                <button type="submit" className="submit-btn" disabled={loading}>
                  {loading ? "Saving..." : editingStock ? "Update" : "Add"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Employee Modal */}
      {showEmployeeModal && (
        <div className="modal-overlay" onClick={() => setShowEmployeeModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingEmployee ? "Edit Employee" : "Add Employee"}</h3>
              <button className="close-btn" onClick={() => setShowEmployeeModal(false)}>
                ×
              </button>
            </div>
            <form onSubmit={handleEmployeeSubmit} className="modal-form">
              <div className="form-group">
                <label>Full Name *</label>
                <input
                  type="text"
                  name="fullName"
                  value={employeeForm.fullName}
                  onChange={handleEmployeeFormChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  name="email"
                  value={employeeForm.email}
                  onChange={handleEmployeeFormChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Password {editingEmployee ? "(Leave blank to keep current)" : "*"}</label>
                <input
                  type="password"
                  name="password"
                  value={employeeForm.password}
                  onChange={handleEmployeeFormChange}
                  required={!editingEmployee}
                />
              </div>
              <div className="form-group checkbox-group">
                <label>
                  <input
                    type="checkbox"
                    name="isActive"
                    checked={employeeForm.isActive}
                    onChange={handleEmployeeFormChange}
                  />
                  Active
                </label>
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => setShowEmployeeModal(false)} className="cancel-btn">
                  Cancel
                </button>
                <button type="submit" className="submit-btn" disabled={loading}>
                  {loading ? "Saving..." : editingEmployee ? "Update" : "Add"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManagerDashboard;