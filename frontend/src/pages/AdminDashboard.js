import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  getDashboardStats,
  getAllDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  getAllUsers,
  createUser,
  updateUser,
  deleteUser,
  getAllStocks,
  createStock,
  updateStock,
  deleteStock,
  getDepartmentReport,
  getStockSummaryReport,
  getLowStockAlerts
} from "../services/adminService";
import "./AdminDashboard.css";

const AdminDashboard = ({ user: propUser, onLogout: propOnLogout }) => {
  const navigate = useNavigate();
  const [user, setUser] = useState(propUser || null);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  // Dashboard states
  const [dashboardStats, setDashboardStats] = useState(null);
  const [lowStockAlerts, setLowStockAlerts] = useState([]);

  // Department states
  const [departments, setDepartments] = useState([]);
  const [showDepartmentModal, setShowDepartmentModal] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState(null);
  const [departmentForm, setDepartmentForm] = useState({
    name: "",
    description: "",
    managerId: "",
    isActive: true
  });

  // User states
  const [users, setUsers] = useState([]);
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [userForm, setUserForm] = useState({
    fullName: "",
    email: "",
    password: "",
    role: "employee",
    departmentId: "",
    isActive: true
  });

  // Stock states
  const [stocks, setStocks] = useState([]);
  const [showStockModal, setShowStockModal] = useState(false);
  const [editingStock, setEditingStock] = useState(null);
  const [stockForm, setStockForm] = useState({
    departmentId: "",
    itemName: "",
    category: "",
    quantity: "",
    unit: "",
    remarks: ""
  });

  // Search and filter
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("All Roles");
  const [departmentFilter, setDepartmentFilter] = useState("All Departments");
  const [categoryFilter, setCategoryFilter] = useState("All Categories");

  // Authentication check on component mount
  useEffect(() => {
    if (!propUser) {
      const userData = localStorage.getItem("user");
      if (!userData) {
        navigate("/");
        return;
      }
      
      try {
        const parsedUser = JSON.parse(userData);
        
        // Verify user is an admin
        if (parsedUser.role !== "admin") {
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

  // Fetch data based on active tab
  useEffect(() => {
    if (user) {
      if (activeTab === "dashboard") {
        fetchDashboardData();
      } else if (activeTab === "departments") {
        fetchDepartments();
      } else if (activeTab === "users") {
        fetchUsers();
        fetchDepartments(); // For department dropdown
      } else if (activeTab === "stocks") {
        fetchStocks();
        fetchDepartments(); // For department dropdown
      }
    }
  }, [activeTab, user]);

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem("user");
    if (propOnLogout) {
      propOnLogout();
    } else {
      navigate("/", { replace: true });
    }
  };

  // ==================== DASHBOARD FUNCTIONS ====================

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, alertsRes] = await Promise.all([
        getDashboardStats(),
        getLowStockAlerts(10)
      ]);
      setDashboardStats(statsRes.data.data);
      setLowStockAlerts(alertsRes.data.data.items);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  // ==================== DEPARTMENT FUNCTIONS ====================

  const fetchDepartments = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getAllDepartments();
      setDepartments(response.data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load departments");
    } finally {
      setLoading(false);
    }
  };

  const handleDepartmentFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setDepartmentForm(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const openAddDepartmentModal = () => {
    setEditingDepartment(null);
    setDepartmentForm({
      name: "",
      description: "",
      managerId: "",
      isActive: true
    });
    setShowDepartmentModal(true);
  };

  const openEditDepartmentModal = (department) => {
    setEditingDepartment(department);
    setDepartmentForm({
      name: department.name,
      description: department.description || "",
      managerId: department.managerId?._id || "",
      isActive: department.isActive
    });
    setShowDepartmentModal(true);
  };

  const handleDepartmentSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (editingDepartment) {
        await updateDepartment(editingDepartment._id, departmentForm);
        setSuccessMessage("Department updated successfully!");
      } else {
        await createDepartment(departmentForm);
        setSuccessMessage("Department created successfully!");
      }
      setShowDepartmentModal(false);
      fetchDepartments();
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save department");
      setTimeout(() => setError(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteDepartment = async (departmentId) => {
    if (!window.confirm("Are you sure you want to delete this department?")) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await deleteDepartment(departmentId);
      setSuccessMessage("Department deleted successfully!");
      fetchDepartments();
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete department");
      setTimeout(() => setError(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  // ==================== USER FUNCTIONS ====================

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getAllUsers();
      setUsers(response.data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  const handleUserFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setUserForm(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const openAddUserModal = () => {
    setEditingUser(null);
    setUserForm({
      fullName: "",
      email: "",
      password: "",
      role: "employee",
      departmentId: "",
      isActive: true
    });
    setShowUserModal(true);
  };

  const openEditUserModal = (user) => {
    setEditingUser(user);
    setUserForm({
      fullName: user.fullName,
      email: user.email,
      password: "",
      role: user.role,
      departmentId: user.departmentId?._id || "",
      isActive: user.isActive
    });
    setShowUserModal(true);
  };

  const handleUserSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const userData = { ...userForm };
      if (editingUser && !userData.password) {
        delete userData.password;
      }

      if (editingUser) {
        await updateUser(editingUser._id, userData);
        setSuccessMessage("User updated successfully!");
      } else {
        await createUser(userData);
        setSuccessMessage("User created successfully!");
      }
      setShowUserModal(false);
      fetchUsers();
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save user");
      setTimeout(() => setError(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this user?")) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await deleteUser(userId);
      setSuccessMessage("User deleted successfully!");
      fetchUsers();
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete user");
      setTimeout(() => setError(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  // ==================== STOCK FUNCTIONS ====================

  const fetchStocks = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getAllStocks();
      setStocks(response.data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load stocks");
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
      departmentId: "",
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
      departmentId: stock.departmentId?._id || "",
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
        await createStock(stockForm);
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

  // ==================== FILTER FUNCTIONS ====================

  const getFilteredDepartments = () => {
    return departments.filter(dept =>
      dept.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (dept.description && dept.description.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  };

  const getFilteredUsers = () => {
    return users.filter(user => {
      const matchesSearch = 
        user.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesRole = roleFilter === "All Roles" || user.role === roleFilter;
      const matchesDept = departmentFilter === "All Departments" || 
        user.departmentId?._id === departmentFilter;
      return matchesSearch && matchesRole && matchesDept;
    });
  };

  const getFilteredStocks = () => {
    return stocks.filter(stock => {
      const matchesSearch = stock.itemName.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = categoryFilter === "All Categories" || 
        stock.category === categoryFilter;
      const matchesDept = departmentFilter === "All Departments" || 
        stock.departmentId?._id === departmentFilter;
      return matchesSearch && matchesCategory && matchesDept;
    });
  };

  // Get available managers for department assignment
  const getAvailableManagers = () => {
    return users.filter(u => u.role === "manager");
  };

  return (
    <div className="admin-dashboard">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-content">
          <h1>Sakthi Infra Tex - Admin Panel</h1>
          <div className="user-info">
            <span>{user?.fullName || "Admin"} ({user?.role})</span>
            <button onClick={handleLogout} className="logout-btn">
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="dashboard-main">
        {/* Title */}
        <div className="dashboard-title">
          <h2>Admin Dashboard</h2>
          <p className="subtitle">Manage all departments, users, and inventory</p>
        </div>

        {/* Alerts */}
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

        {/* Tabs */}
        <div className="tabs">
          <button
            className={`tab-btn ${activeTab === "dashboard" ? "active" : ""}`}
            onClick={() => setActiveTab("dashboard")}
          >
            Dashboard
          </button>
          <button
            className={`tab-btn ${activeTab === "departments" ? "active" : ""}`}
            onClick={() => setActiveTab("departments")}
          >
            Departments
          </button>
          <button
            className={`tab-btn ${activeTab === "users" ? "active" : ""}`}
            onClick={() => setActiveTab("users")}
          >
            Users
          </button>
          <button
            className={`tab-btn ${activeTab === "stocks" ? "active" : ""}`}
            onClick={() => setActiveTab("stocks")}
          >
            Stocks
          </button>
        </div>

        {/* Dashboard Overview Tab */}
        {activeTab === "dashboard" && (
          <div className="tab-content">
            {loading ? (
              <div className="loading">Loading dashboard data...</div>
            ) : dashboardStats ? (
              <>
                {/* Stats Cards */}
                <div className="stats-grid">
                  <div className="stat-card">
                    <div className="stat-icon">🏢</div>
                    <div className="stat-content">
                      <div className="stat-value">{dashboardStats.overview.totalDepartments}</div>
                      <div className="stat-label">Active Departments</div>
                    </div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon">👥</div>
                    <div className="stat-content">
                      <div className="stat-value">{dashboardStats.overview.totalUsers}</div>
                      <div className="stat-label">Total Users</div>
                    </div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon">👔</div>
                    <div className="stat-content">
                      <div className="stat-value">{dashboardStats.overview.totalManagers}</div>
                      <div className="stat-label">Managers</div>
                    </div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon">📦</div>
                    <div className="stat-content">
                      <div className="stat-value">{dashboardStats.overview.totalStockItems}</div>
                      <div className="stat-label">Stock Items</div>
                    </div>
                  </div>
                </div>

                {/* Department Stats */}
                {dashboardStats.departmentStats && dashboardStats.departmentStats.length > 0 && (
                  <div className="section">
                    <h3 className="section-title">Department Statistics</h3>
                    <div className="table-container">
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>Department</th>
                            <th>Employees</th>
                            <th>Stock Items</th>
                            <th>Total Stock Value</th>
                          </tr>
                        </thead>
                        <tbody>
                          {dashboardStats.departmentStats.map((dept) => (
                            <tr key={dept._id}>
                              <td>{dept.name}</td>
                              <td>{dept.employeeCount}</td>
                              <td>{dept.stockItemCount}</td>
                              <td>{dept.totalStockValue.toFixed(2)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Low Stock Alerts */}
                {lowStockAlerts && lowStockAlerts.length > 0 && (
                  <div className="section">
                    <h3 className="section-title">⚠️ Low Stock Alerts</h3>
                    <div className="table-container">
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>Item Name</th>
                            <th>Department</th>
                            <th>Quantity</th>
                            <th>Unit</th>
                          </tr>
                        </thead>
                        <tbody>
                          {lowStockAlerts.map((stock) => (
                            <tr key={stock._id}>
                              <td>{stock.itemName}</td>
                              <td>{stock.departmentId?.name || "N/A"}</td>
                              <td>
                                <span className="status inactive">{stock.quantity}</span>
                              </td>
                              <td>{stock.unit}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="loading">No data available</div>
            )}
          </div>
        )}

        {/* Departments Tab */}
        {activeTab === "departments" && (
          <div className="tab-content">
            <div className="controls-bar">
              <input
                type="text"
                placeholder="Search departments..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
              <button onClick={openAddDepartmentModal} className="add-btn">
                + Add Department
              </button>
            </div>

            {loading ? (
              <div className="loading">Loading...</div>
            ) : (
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Description</th>
                      <th>Manager</th>
                      <th>Employees</th>
                      <th>Stock Items</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {getFilteredDepartments().length === 0 ? (
                      <tr>
                        <td colSpan="7" className="no-data">
                          No departments found
                        </td>
                      </tr>
                    ) : (
                      getFilteredDepartments().map(dept => (
                        <tr key={dept._id}>
                          <td><strong>{dept.name}</strong></td>
                          <td>{dept.description || "-"}</td>
                          <td>{dept.managerId?.fullName || "Not assigned"}</td>
                          <td>{dept.employeeCount || 0}</td>
                          <td>{dept.stockCount || 0}</td>
                          <td>
                            <span className={`status ${dept.isActive ? "active" : "inactive"}`}>
                              {dept.isActive ? "Active" : "Inactive"}
                            </span>
                          </td>
                          <td className="actions">
                            <button
                              onClick={() => openEditDepartmentModal(dept)}
                              className="edit-btn"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteDepartment(dept._id)}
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

        {/* Users Tab */}
        {activeTab === "users" && (
          <div className="tab-content">
            <div className="controls-bar">
              <input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="category-select"
              >
                <option>All Roles</option>
                <option value="admin">Admin</option>
                <option value="manager">Manager</option>
                <option value="employee">Employee</option>
              </select>
              <select
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
                className="category-select"
              >
                <option>All Departments</option>
                {departments.map(dept => (
                  <option key={dept._id} value={dept._id}>
                    {dept.name}
                  </option>
                ))}
              </select>
              <button onClick={openAddUserModal} className="add-btn">
                + Add User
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
                      <th>Role</th>
                      <th>Department</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {getFilteredUsers().length === 0 ? (
                      <tr>
                        <td colSpan="6" className="no-data">
                          No users found
                        </td>
                      </tr>
                    ) : (
                      getFilteredUsers().map(user => (
                        <tr key={user._id}>
                          <td><strong>{user.fullName}</strong></td>
                          <td>{user.email}</td>
                          <td>
                            <span className="role-badge">{user.role}</span>
                          </td>
                          <td>{user.departmentId?.name || "N/A"}</td>
                          <td>
                            <span className={`status ${user.isActive ? "active" : "inactive"}`}>
                              {user.isActive ? "Active" : "Inactive"}
                            </span>
                          </td>
                          <td className="actions">
                            <button
                              onClick={() => openEditUserModal(user)}
                              className="edit-btn"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteUser(user._id)}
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

        {/* Stocks Tab */}
        {activeTab === "stocks" && (
          <div className="tab-content">
            <div className="controls-bar">
              <input
                type="text"
                placeholder="Search stocks..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="category-select"
              >
                <option>All Categories</option>
                <option value="Raw Material">Raw Material</option>
                <option value="Semi-Finished">Semi-Finished</option>
                <option value="Finished Goods">Finished Goods</option>
              </select>
              <select
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
                className="category-select"
              >
                <option>All Departments</option>
                {departments.map(dept => (
                  <option key={dept._id} value={dept._id}>
                    {dept.name}
                  </option>
                ))}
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
                      <th>Department</th>
                      <th>Quantity</th>
                      <th>Unit</th>
                      <th>Last Updated</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {getFilteredStocks().length === 0 ? (
                      <tr>
                        <td colSpan="7" className="no-data">
                          No stock items found
                        </td>
                      </tr>
                    ) : (
                      getFilteredStocks().map(stock => (
                        <tr key={stock._id}>
                          <td><strong>{stock.itemName}</strong></td>
                          <td>{stock.category || "-"}</td>
                          <td>{stock.departmentId?.name || "N/A"}</td>
                          <td>{stock.quantity}</td>
                          <td>{stock.unit}</td>
                          <td>
                            {new Date(stock.updatedAt).toLocaleDateString("en-IN", {
                              year: "numeric",
                              month: "short",
                              day: "numeric"
                            })}
                          </td>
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
      </main>

      {/* Department Modal */}
      {showDepartmentModal && (
        <div className="modal-overlay" onClick={() => setShowDepartmentModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingDepartment ? "Edit Department" : "Add Department"}</h3>
              <button className="close-btn" onClick={() => setShowDepartmentModal(false)}>
                ×
              </button>
            </div>
            <form onSubmit={handleDepartmentSubmit} className="modal-form">
              <div className="form-group">
                <label>Department Name *</label>
                <input
                  type="text"
                  name="name"
                  value={departmentForm.name}
                  onChange={handleDepartmentFormChange}
                  placeholder="e.g., Spinning, Knitting"
                  required
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  value={departmentForm.description}
                  onChange={handleDepartmentFormChange}
                  rows="3"
                  placeholder="Department description (optional)"
                />
              </div>
              <div className="form-group">
                <label>Assign Manager</label>
                <select
                  name="managerId"
                  value={departmentForm.managerId}
                  onChange={handleDepartmentFormChange}
                >
                  <option value="">No manager assigned</option>
                  {getAvailableManagers().map(manager => (
                    <option key={manager._id} value={manager._id}>
                      {manager.fullName} ({manager.email})
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group checkbox-group">
                <label>
                  <input
                    type="checkbox"
                    name="isActive"
                    checked={departmentForm.isActive}
                    onChange={handleDepartmentFormChange}
                  />
                  Active
                </label>
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => setShowDepartmentModal(false)} className="cancel-btn">
                  Cancel
                </button>
                <button type="submit" className="submit-btn" disabled={loading}>
                  {loading ? "Saving..." : editingDepartment ? "Update" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* User Modal */}
      {showUserModal && (
        <div className="modal-overlay" onClick={() => setShowUserModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingUser ? "Edit User" : "Add User"}</h3>
              <button className="close-btn" onClick={() => setShowUserModal(false)}>
                ×
              </button>
            </div>
            <form onSubmit={handleUserSubmit} className="modal-form">
              <div className="form-group">
                <label>Full Name *</label>
                <input
                  type="text"
                  name="fullName"
                  value={userForm.fullName}
                  onChange={handleUserFormChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  name="email"
                  value={userForm.email}
                  onChange={handleUserFormChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Password {editingUser ? "(Leave blank to keep current)" : "*"}</label>
                <input
                  type="password"
                  name="password"
                  value={userForm.password}
                  onChange={handleUserFormChange}
                  required={!editingUser}
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Role *</label>
                  <select
                    name="role"
                    value={userForm.role}
                    onChange={handleUserFormChange}
                    required
                  >
                    <option value="employee">Employee</option>
                    <option value="manager">Manager</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Department *</label>
                  <select
                    name="departmentId"
                    value={userForm.departmentId}
                    onChange={handleUserFormChange}
                    required
                  >
                    <option value="">Select department</option>
                    {departments.map(dept => (
                      <option key={dept._id} value={dept._id}>
                        {dept.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="form-group checkbox-group">
                <label>
                  <input
                    type="checkbox"
                    name="isActive"
                    checked={userForm.isActive}
                    onChange={handleUserFormChange}
                  />
                  Active
                </label>
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => setShowUserModal(false)} className="cancel-btn">
                  Cancel
                </button>
                <button type="submit" className="submit-btn" disabled={loading}>
                  {loading ? "Saving..." : editingUser ? "Update" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
                <label>Department *</label>
                <select
                  name="departmentId"
                  value={stockForm.departmentId}
                  onChange={handleStockFormChange}
                  required
                >
                  <option value="">Select department</option>
                  {departments.map(dept => (
                    <option key={dept._id} value={dept._id}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Item Name *</label>
                <input
                  type="text"
                  name="itemName"
                  value={stockForm.itemName}
                  onChange={handleStockFormChange}
                  placeholder="e.g., Cotton Yarn, Finished T-Shirts"
                  required
                />
              </div>
              <div className="form-group">
                <label>Category</label>
                <select
                  name="category"
                  value={stockForm.category}
                  onChange={handleStockFormChange}
                >
                  <option value="">Select category</option>
                  <option value="Raw Material">Raw Material</option>
                  <option value="Semi-Finished">Semi-Finished</option>
                  <option value="Finished Goods">Finished Goods</option>
                </select>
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
                  placeholder="Additional notes (optional)"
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
    </div>
  );
};

export default AdminDashboard;