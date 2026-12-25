import { Routes, Route } from "react-router-dom";

import HomePage from "../pages/public/HomePage";
import LoginPage from "../pages/public/LoginPage";
import RegisterPage from "../pages/public/RegisterPage";

import CustomerDashboardPage from "../pages/customer/CustomerDashboardPage";
import AdminDashboardPage from "../pages/admin/AdminDashboardPage";

import ProtectedRoute from "./ProtectedRoute";
import AdminRoute from "./AdminRoute";

function AppRoutes() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Routes requiring authentication */}
      <Route element={<ProtectedRoute />}>
        <Route
          path="/account"
          element={<CustomerDashboardPage />}
        />

        {/* Routes restricted to administrators */}
        <Route element={<AdminRoute />}>
          <Route
            path="/admin"
            element={<AdminDashboardPage />}
          />
        </Route>
      </Route>
    </Routes>
  );
}

export default AppRoutes;