import "./App.css";
import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import ReportHazard from "./pages/ReportHazard";
import Home from "./pages/Home";
import ViewReport from "./pages/ViewReport";
import HazardMap from "./pages/HazardMap";
import AllReports from "./pages/AllReports";
import MyReports from "./pages/MyReports";
import EmergencyWeather from "./pages/EmergencyWeather";
import AdminDashboard from "./pages/AdminDashboard";
import HazardDetails from "./pages/HazardDetails";
import DashboardLayout from "./components/DashboardLayout";
import { Bounce, ToastContainer } from "react-toastify";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
import AdminReports from "./pages/AdminReports";
import ForwardReports from "./pages/ForwardReports";
import AuthorityTracking from "./pages/AuthorityTracking";
import Profile from "./pages/Profile";


function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected user routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/report-hazard" element={<ReportHazard />} />
            <Route path="/hazard-map" element={<HazardMap />} />
            <Route path="/reports" element={<AllReports />} />
            <Route path="/my-reports" element={<MyReports />} />
            <Route path="/hazard-details" element={<HazardDetails />} />
            <Route path="/view-report" element={<ViewReport />} />
            <Route path="/emergency-weather" element={<EmergencyWeather />} />
            <Route path="/forward-reports" element={<ForwardReports />} />
            <Route path="/authority-tracking" element={<AuthorityTracking />} />
            

            {/* Admin-only route */}

            <Route element={<AdminRoute />}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin-reports" element={<AdminReports />} />
            </Route>
          </Route>
        </Route>
      </Routes>

      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick={false}
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
        transition={Bounce}
      />
    </>
  );
}

export default App;
