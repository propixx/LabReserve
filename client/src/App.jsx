import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";
import { AppShell } from "./components/AppShell.jsx";
import { AdminBookingsPage } from "./pages/AdminBookingsPage.jsx";
import { BookingsPage } from "./pages/BookingsPage.jsx";
import { DashboardPage } from "./pages/DashboardPage.jsx";
import { EquipmentPage } from "./pages/EquipmentPage.jsx";
import { LoginPage } from "./pages/LoginPage.jsx";
import { MaintenancePage } from "./pages/MaintenancePage.jsx";
import { RegisterPage } from "./pages/RegisterPage.jsx";

function ProtectedRoute({ children, admin = false }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="app-loading"><span className="spinner" />Preparing your laboratory workspace…</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (admin && user.role !== "admin") return <Navigate to="/dashboard" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route element={<ProtectedRoute><AppShell /></ProtectedRoute>}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/equipment" element={<EquipmentPage />} />
        <Route path="/bookings" element={<BookingsPage />} />
        <Route path="/maintenance" element={<MaintenancePage />} />
        <Route path="/approvals" element={<ProtectedRoute admin><AdminBookingsPage /></ProtectedRoute>} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
