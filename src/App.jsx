
import "./App.css";
import { Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/Home";

import Dashboard from "./pages/Dashboard";
import ReportHazard from "./pages/ReportHazard";
import ViewReport from "./pages/ViewReport";
import HazardMap from "./pages/HazardMap";
import AllReports from "./pages/AllReports";
import MyReports from "./pages/MyReports";
import EmergencyWeather from "./pages/EmergencyWeather";
import HazardDetails from "./pages/HazardDetails";
import Profile from "./pages/Profile";

import AdminDashboard from "./pages/AdminDashboard";
import AdminReports from "./pages/AdminReports";
import ForwardReports from "./pages/ForwardReports";
import AuthorityTracking from "./pages/AuthorityTracking";

import AuthorityDashboard from "./pages/AuthorityDashboard";
import AuthorityReportDetails from "./pages/AuthorityReportDetails";

import DashboardLayout from "./components/DashboardLayout";
import AuthorityLayout from "./components/Authoritylayout";

import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
import AuthorityRoute from "./components/AuthorityRoute";

import { Bounce, ToastContainer } from "react-toastify";
import Authoritylayout from "./components/Authoritylayout";

function App() {
  return (
    <>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* User and Admin Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            {/* User Routes */}
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/report-hazard" element={<ReportHazard />} />
            <Route path="/hazard-map" element={<HazardMap />} />
            <Route path="/reports" element={<AllReports />} />
            <Route path="/my-reports" element={<MyReports />} />
            <Route path="/hazard-details" element={<HazardDetails />} />
            <Route path="/view-report" element={<ViewReport />} />
            <Route
              path="/emergency-weather"
              element={<EmergencyWeather />}
            />

            {/* Admin Routes */}
            <Route element={<AdminRoute />}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin-reports" element={<AdminReports />} />
              <Route path="/forward-reports" element={<ForwardReports />} />
              <Route
                path="/authority-tracking"
                element={<AuthorityTracking />}
              />
            </Route>
          </Route>
        </Route>

        {/* Authority Routes */}
        <Route element={<AuthorityRoute />}>
          <Route element={<Authoritylayout />}>
            <Route
              path="/authority"
              element={<AuthorityDashboard />}
            />
            <Route
              path="/authority-report/:id"
              element={<AuthorityReportDetails />}
            />
          </Route>
        </Route>
      </Routes>

      {/* Toast Notifications */}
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
