import {
  HiHome,
  HiMap,
  HiPlusCircle,
  HiDocumentText,
  HiClipboardList,
  HiCloud,
  HiLogout,
  HiPaperAirplane,
  HiClipboardCheck,
} from "react-icons/hi";

import { Link, useNavigate } from "react-router-dom";

function Sidebar() {
  const navigate = useNavigate();

  // Get logged-in user
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  // Check user role
  const isAdmin = user.userType === "admin";

  // Dashboard path based on role
  const dashboardPath = isAdmin ? "/admin" : "/dashboard";

  // Logout function
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <aside className="fixed top-0 left-0 z-50 w-64 h-screen overflow-y-auto bg-[#173D34] text-white p-5">
      {/* Logo */}
      <h1 className="text-2xl font-bold mb-10">🛡 SafeRoute</h1>

      {/* Main Menu */}
      <p className="text-xs text-green-300 uppercase mb-4">Main Menu</p>

      <nav className="space-y-2">
        <Link
          to={dashboardPath}
          className="flex items-center gap-3 p-3 rounded-lg bg-[#26745B]"
        >
          <HiHome /> Dashboard
        </Link>

        <Link
          to="/hazard-map"
          className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/10"
        >
          <HiMap /> Hazard Map
        </Link>

        <Link
          to="/report-hazard"
          className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/10"
        >
          <HiPlusCircle /> Report a Hazard
        </Link>

        <Link
          to="/reports"
          className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/10"
        >
          <HiDocumentText /> All Reports
        </Link>

        <Link
          to="/my-reports"
          className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/10"
        >
          <HiClipboardList /> My Reports
        </Link>

        <Link
          to="/emergency-weather"
          className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/10"
        >
          <HiCloud /> Emergency & Weather
        </Link>
      </nav>

      {/* Admin Menu */}
      {isAdmin && (
        <>
          <p className="text-xs text-green-300 uppercase mt-8 mb-4">
            Administration
          </p>

          <nav className="space-y-2">
            <Link
              to="/admin"
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/10"
            >
              <HiHome /> Admin Dashboard
            </Link>

            <Link
              to="/admin-reports"
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/10"
            >
              <HiDocumentText /> Manage Reports
            </Link>

            <Link
              to="/forward-reports"
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/10"
            >
              <HiPaperAirplane /> Forward Reports
            </Link>

            <Link
              to="/authority-tracking"
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/10"
            >
              <HiClipboardCheck /> Authority Tracking
            </Link>
          </nav>
        </>
      )}

      {/* Logout */}
      <button
        onClick={handleLogout}
        className="w-full flex items-center gap-3 p-3 rounded-lg mt-10 text-red-200 hover:bg-white/10"
      >
        <HiLogout /> Logout
      </button>
    </aside>
  );
}

export default Sidebar;
