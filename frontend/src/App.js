import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import AdminDashboard from "./pages/AdminDashboard";
import ManagerDashboard from "./pages/ManagerDashboard";
import EmployeeDashboard from "./pages/EmployeeDashboard";

const App = () => {
  const user = JSON.parse(localStorage.getItem("user"));

  const getRedirect = () => {
    if (!user) return <Login />;
    if (user.role === "admin") return <Navigate to="/admin-dashboard" />;
    if (user.role === "manager") return <Navigate to="/manager-dashboard" />;
    return <Navigate to="/employee-dashboard" />;
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={getRedirect()} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/manager-dashboard" element={<ManagerDashboard />} />
        <Route path="/employee-dashboard" element={<EmployeeDashboard />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
