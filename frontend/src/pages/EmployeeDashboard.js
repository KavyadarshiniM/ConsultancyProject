import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getDepartmentStocks, updateStockQuantity } from "../services/employeeservice";

const EmployeeDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  const [stocks, setStocks] = useState([]);
  const [departmentName, setDepartmentName] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedStock, setSelectedStock] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [focusedInput, setFocusedInput] = useState(null);
  const [hoveredBtn, setHoveredBtn] = useState(null);

  const [formData, setFormData] = useState({
    quantity: "",
    remarks: ""
  });

  useEffect(() => {
    // Check if user is logged in
    const userData = localStorage.getItem("user");
    if (!userData) {
      navigate("/");
      return;
    }
    
    try {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      fetchStocks();
    } catch (error) {
      console.error("Error parsing user data:", error);
      localStorage.removeItem("user");
      navigate("/");
    }
  }, [navigate]);

  const fetchStocks = async () => {
    try {
      setIsLoading(true);
      const response = await getDepartmentStocks();
      setStocks(response.data.stocks);
      setDepartmentName(response.data.department.name);
      setError("");
    } catch (err) {
      setError("Failed to load stock data");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    // Clear user data from localStorage
    localStorage.removeItem("user");
    // Navigate to login page
    navigate("/");
  };

  const openUpdateModal = (stock) => {
    setSelectedStock(stock);
    setFormData({
      quantity: stock.quantity,
      remarks: stock.remarks || ""
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateStockQuantity(selectedStock._id, formData.quantity, formData.remarks);
      setSuccessMessage("Stock quantity updated successfully");
      setShowModal(false);
      fetchStocks();
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update stock quantity");
      setTimeout(() => setError(""), 3000);
    }
  };

  const filteredStocks = stocks.filter((stock) => {
    const matchesSearch = stock.itemName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === "all" || stock.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const getCategoryBadgeStyle = (category) => {
    const baseStyle = { ...styles.badge };
    switch (category) {
      case "Raw Material":
        return { ...baseStyle, ...styles.badgeRaw };
      case "Semi-Finished":
        return { ...baseStyle, ...styles.badgeSemi };
      case "Finished Goods":
        return { ...baseStyle, ...styles.badgeFinished };
      default:
        return baseStyle;
    }
  };

  const styles = {
    container: {
      minHeight: "100vh",
      backgroundColor: "#f9fafb",
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    },
    header: {
      backgroundColor: "#ffffff",
      borderBottom: "1px solid #e5e7eb",
      padding: "16px 32px",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center"
    },
    logo: {
      fontSize: "20px",
      fontWeight: "600",
      color: "#111827"
    },
    userInfo: {
      display: "flex",
      alignItems: "center",
      gap: "24px"
    },
    userText: {
      fontSize: "14px",
      color: "#6b7280"
    },
    logoutBtn: {
      padding: "8px 16px",
      backgroundColor: "#111827",
      color: "#ffffff",
      border: "none",
      borderRadius: "6px",
      fontSize: "14px",
      fontWeight: "500",
      cursor: "pointer",
      transition: "background-color 0.2s"
    },
    main: {
      padding: "32px",
      maxWidth: "1400px",
      margin: "0 auto"
    },
    titleSection: {
      marginBottom: "32px"
    },
    title: {
      fontSize: "24px",
      fontWeight: "600",
      color: "#111827",
      marginBottom: "4px"
    },
    subtitle: {
      fontSize: "14px",
      color: "#6b7280"
    },
    card: {
      backgroundColor: "#ffffff",
      borderRadius: "8px",
      boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)",
      border: "1px solid #e5e7eb",
      padding: "24px"
    },
    toolbar: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: "24px",
      gap: "16px",
      flexWrap: "wrap"
    },
    searchFilter: {
      display: "flex",
      gap: "12px",
      flex: "1",
      flexWrap: "wrap"
    },
    input: {
      padding: "10px 12px",
      border: "1px solid #d1d5db",
      borderRadius: "6px",
      fontSize: "14px",
      outline: "none",
      flex: "1",
      minWidth: "200px",
      transition: "all 0.2s",
      color: "#111827",
      backgroundColor: "#ffffff"
    },
    select: {
      padding: "10px 12px",
      border: "1px solid #d1d5db",
      borderRadius: "6px",
      fontSize: "14px",
      outline: "none",
      backgroundColor: "#ffffff",
      cursor: "pointer",
      color: "#111827",
      transition: "all 0.2s"
    },
    table: {
      width: "100%",
      borderCollapse: "collapse",
      fontSize: "14px"
    },
    th: {
      textAlign: "left",
      padding: "12px",
      borderBottom: "2px solid #e5e7eb",
      fontWeight: "600",
      color: "#374151",
      fontSize: "13px",
      textTransform: "uppercase",
      letterSpacing: "0.05em"
    },
    td: {
      padding: "16px 12px",
      borderBottom: "1px solid #f3f4f6",
      color: "#111827"
    },
    badge: {
      display: "inline-block",
      padding: "4px 10px",
      borderRadius: "4px",
      fontSize: "12px",
      fontWeight: "500"
    },
    badgeRaw: {
      backgroundColor: "#dbeafe",
      color: "#1e40af"
    },
    badgeSemi: {
      backgroundColor: "#fed7aa",
      color: "#c2410c"
    },
    badgeFinished: {
      backgroundColor: "#d1fae5",
      color: "#065f46"
    },
    updateBtn: {
      padding: "8px 16px",
      backgroundColor: "#111827",
      color: "#ffffff",
      border: "none",
      borderRadius: "6px",
      fontSize: "13px",
      fontWeight: "500",
      cursor: "pointer",
      transition: "background-color 0.2s"
    },
    modal: {
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: "rgba(0, 0, 0, 0.5)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 1000
    },
    modalContent: {
      backgroundColor: "#ffffff",
      borderRadius: "8px",
      padding: "32px",
      maxWidth: "500px",
      width: "90%",
      maxHeight: "90vh",
      overflowY: "auto",
      boxShadow: "0 10px 25px rgba(0, 0, 0, 0.2)"
    },
    modalHeader: {
      fontSize: "20px",
      fontWeight: "600",
      color: "#111827",
      marginBottom: "8px"
    },
    modalSubheader: {
      fontSize: "14px",
      color: "#6b7280",
      marginBottom: "24px"
    },
    stockInfo: {
      backgroundColor: "#f9fafb",
      borderRadius: "6px",
      padding: "16px",
      marginBottom: "24px",
      border: "1px solid #e5e7eb"
    },
    stockInfoRow: {
      display: "flex",
      justifyContent: "space-between",
      marginBottom: "8px"
    },
    stockInfoLabel: {
      fontSize: "13px",
      color: "#6b7280",
      fontWeight: "500"
    },
    stockInfoValue: {
      fontSize: "13px",
      color: "#111827",
      fontWeight: "600"
    },
    formGroup: {
      marginBottom: "20px"
    },
    label: {
      display: "block",
      fontSize: "14px",
      fontWeight: "500",
      color: "#374151",
      marginBottom: "6px"
    },
    formInput: {
      width: "100%",
      padding: "10px 12px",
      fontSize: "14px",
      color: "#111827",
      backgroundColor: "#ffffff",
      border: "1px solid #d1d5db",
      borderRadius: "6px",
      outline: "none",
      transition: "all 0.2s",
      boxSizing: "border-box"
    },
    textarea: {
      width: "100%",
      padding: "10px 12px",
      fontSize: "14px",
      color: "#111827",
      backgroundColor: "#ffffff",
      border: "1px solid #d1d5db",
      borderRadius: "6px",
      outline: "none",
      transition: "all 0.2s",
      boxSizing: "border-box",
      minHeight: "80px",
      resize: "vertical",
      fontFamily: "inherit"
    },
    modalButtons: {
      display: "flex",
      gap: "12px",
      marginTop: "24px"
    },
    submitBtn: {
      flex: 1,
      padding: "10px 16px",
      fontSize: "14px",
      fontWeight: "500",
      color: "#ffffff",
      backgroundColor: "#111827",
      border: "none",
      borderRadius: "6px",
      cursor: "pointer",
      transition: "background-color 0.2s"
    },
    cancelBtn: {
      flex: 1,
      padding: "10px 16px",
      fontSize: "14px",
      fontWeight: "500",
      color: "#374151",
      backgroundColor: "#ffffff",
      border: "1px solid #d1d5db",
      borderRadius: "6px",
      cursor: "pointer",
      transition: "all 0.2s"
    },
    emptyState: {
      textAlign: "center",
      padding: "48px 24px"
    },
    emptyStateText: {
      fontSize: "16px",
      color: "#6b7280",
      margin: 0
    },
    alert: {
      padding: "12px 16px",
      borderRadius: "6px",
      marginBottom: "24px",
      fontSize: "14px"
    },
    alertSuccess: {
      backgroundColor: "#d1fae5",
      color: "#065f46",
      border: "1px solid #6ee7b7"
    },
    alertError: {
      backgroundColor: "#fef2f2",
      color: "#991b1b",
      border: "1px solid #fecaca"
    },
    loading: {
      textAlign: "center",
      padding: "48px 24px",
      fontSize: "16px",
      color: "#6b7280"
    }
  };

  if (isLoading) {
    return (
      <div style={styles.container}>
        <div style={styles.loading}>Loading stock data...</div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.logo}>Sakthi Infra Tex</div>
        <div style={styles.userInfo}>
          <span style={styles.userText}>
            {user?.fullName} ({user?.role})
          </span>
          <button
            onClick={handleLogout}
            style={{
              ...styles.logoutBtn,
              ...(hoveredBtn === "logout" ? { backgroundColor: "#1f2937" } : {})
            }}
            onMouseEnter={() => setHoveredBtn("logout")}
            onMouseLeave={() => setHoveredBtn(null)}
          >
            Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div style={styles.main}>
        <div style={styles.titleSection}>
          <h2 style={styles.title}>Employee Dashboard</h2>
          <p style={styles.subtitle}>Department: {departmentName}</p>
        </div>

        {/* Alert Messages */}
        {successMessage && (
          <div style={{ ...styles.alert, ...styles.alertSuccess }}>
            {successMessage}
          </div>
        )}
        {error && (
          <div style={{ ...styles.alert, ...styles.alertError }}>
            {error}
          </div>
        )}

        <div style={styles.card}>
          {/* Toolbar */}
          <div style={styles.toolbar}>
            <div style={styles.searchFilter}>
              <input
                type="text"
                placeholder="Search by item name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  ...styles.input,
                  ...(focusedInput === "search"
                    ? {
                        border: "1px solid #111827",
                        boxShadow: "0 0 0 3px rgba(17, 24, 39, 0.1)"
                      }
                    : {})
                }}
                onFocus={() => setFocusedInput("search")}
                onBlur={() => setFocusedInput(null)}
              />
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                style={{
                  ...styles.select,
                  ...(focusedInput === "filter"
                    ? {
                        border: "1px solid #111827",
                        boxShadow: "0 0 0 3px rgba(17, 24, 39, 0.1)"
                      }
                    : {})
                }}
                onFocus={() => setFocusedInput("filter")}
                onBlur={() => setFocusedInput(null)}
              >
                <option value="all">All Categories</option>
                <option value="Raw Material">Raw Material</option>
                <option value="Semi-Finished">Semi-Finished</option>
                <option value="Finished Goods">Finished Goods</option>
              </select>
            </div>
          </div>

          {/* Stock Table */}
          {filteredStocks.length === 0 ? (
            <div style={styles.emptyState}>
              <p style={styles.emptyStateText}>No stock items found</p>
              <p style={{ fontSize: "13px", marginTop: "8px", color: "#6b7280" }}>
                {searchTerm || filterCategory !== "all"
                  ? "Try adjusting your search or filters"
                  : "No stock items available in your department"}
              </p>
            </div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>Item Name</th>
                    <th style={styles.th}>Category</th>
                    <th style={styles.th}>Current Quantity</th>
                    <th style={styles.th}>Unit</th>
                    <th style={styles.th}>Last Updated</th>
                    <th style={styles.th}>Remarks</th>
                    <th style={styles.th}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStocks.map((stock) => (
                    <tr key={stock._id}>
                      <td style={styles.td}>{stock.itemName}</td>
                      <td style={styles.td}>
                        <span style={getCategoryBadgeStyle(stock.category)}>
                          {stock.category || "N/A"}
                        </span>
                      </td>
                      <td style={styles.td}>
                        <strong>{stock.quantity}</strong>
                      </td>
                      <td style={styles.td}>{stock.unit}</td>
                      <td style={styles.td}>
                        {new Date(stock.updatedAt).toLocaleDateString("en-IN", {
                          year: "numeric",
                          month: "short",
                          day: "numeric"
                        })}
                      </td>
                      <td style={styles.td}>{stock.remarks || "-"}</td>
                      <td style={styles.td}>
                        <button
                          onClick={() => openUpdateModal(stock)}
                          style={{
                            ...styles.updateBtn,
                            ...(hoveredBtn === stock._id ? { backgroundColor: "#1f2937" } : {})
                          }}
                          onMouseEnter={() => setHoveredBtn(stock._id)}
                          onMouseLeave={() => setHoveredBtn(null)}
                        >
                          Update Quantity
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Update Quantity Modal */}
      {showModal && selectedStock && (
        <div style={styles.modal} onClick={() => setShowModal(false)}>
          <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <h2 style={styles.modalHeader}>Update Stock Quantity</h2>
            <p style={styles.modalSubheader}>Modify the quantity for this stock item</p>

            {/* Current Stock Info */}
            <div style={styles.stockInfo}>
              <div style={styles.stockInfoRow}>
                <span style={styles.stockInfoLabel}>Item Name:</span>
                <span style={styles.stockInfoValue}>{selectedStock.itemName}</span>
              </div>
              <div style={styles.stockInfoRow}>
                <span style={styles.stockInfoLabel}>Category:</span>
                <span style={styles.stockInfoValue}>{selectedStock.category}</span>
              </div>
              <div style={styles.stockInfoRow}>
                <span style={styles.stockInfoLabel}>Current Quantity:</span>
                <span style={styles.stockInfoValue}>
                  {selectedStock.quantity} {selectedStock.unit}
                </span>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              <div style={styles.formGroup}>
                <label htmlFor="quantity" style={styles.label}>
                  New Quantity *
                </label>
                <input
                  id="quantity"
                  type="number"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  style={{
                    ...styles.formInput,
                    ...(focusedInput === "quantity"
                      ? {
                          border: "1px solid #111827",
                          boxShadow: "0 0 0 3px rgba(17, 24, 39, 0.1)"
                        }
                      : {})
                  }}
                  onFocus={() => setFocusedInput("quantity")}
                  onBlur={() => setFocusedInput(null)}
                  min="0"
                  step="0.01"
                  placeholder={`Enter quantity in ${selectedStock.unit}`}
                  required
                />
              </div>

              <div style={styles.formGroup}>
                <label htmlFor="remarks" style={styles.label}>
                  Remarks
                </label>
                <textarea
                  id="remarks"
                  value={formData.remarks}
                  onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                  style={{
                    ...styles.textarea,
                    ...(focusedInput === "remarks"
                      ? {
                          border: "1px solid #111827",
                          boxShadow: "0 0 0 3px rgba(17, 24, 39, 0.1)"
                        }
                      : {})
                  }}
                  onFocus={() => setFocusedInput("remarks")}
                  onBlur={() => setFocusedInput(null)}
                  placeholder="Add any notes about this update (optional)"
                />
              </div>

              <div style={styles.modalButtons}>
                <button
                  type="submit"
                  style={{
                    ...styles.submitBtn,
                    ...(hoveredBtn === "submit" ? { backgroundColor: "#1f2937" } : {})
                  }}
                  onMouseEnter={() => setHoveredBtn("submit")}
                  onMouseLeave={() => setHoveredBtn(null)}
                >
                  Update Quantity
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  style={{
                    ...styles.cancelBtn,
                    ...(hoveredBtn === "cancel"
                      ? {
                          backgroundColor: "#f9fafb",
                          borderColor: "#9ca3af"
                        }
                      : {})
                  }}
                  onMouseEnter={() => setHoveredBtn("cancel")}
                  onMouseLeave={() => setHoveredBtn(null)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeDashboard;