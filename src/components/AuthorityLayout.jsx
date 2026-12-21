
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  HiShieldCheck,
  HiHome,
  HiLogout,
  HiMenuAlt2
} from "react-icons/hi";
import { useState } from "react";

function AuthorityLayout() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const user = JSON.parse(localStorage.getItem("user") || "null");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-[#F7F9F7] flex">

      {/* Sidebar */}
      <aside
        className={`fixed md:static inset-y-0 left-0 z-50 w-64 bg-[#173D34] text-white flex flex-col transform transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        {/* Logo */}
        <div className="px-6 py-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="bg-[#26745B] p-2 rounded-lg">
              <HiShieldCheck className="text-2xl text-white" />
            </div>

            <div>
              <h1 className="text-xl font-bold">SafeRoute</h1>
              <p className="text-xs text-gray-300">Authority Portal</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6">
          <p className="text-xs uppercase tracking-wider text-gray-400 mb-4 px-3">
            Main Menu
          </p>

          <NavLink
            to="/authority"
            end
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                isActive
                  ? "bg-[#26745B] text-white"
                  : "text-gray-300 hover:bg-white/10 hover:text-white"
              }`
            }
          >
            <HiHome className="text-xl" />
            <span>Dashboard</span>
          </NavLink>
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-gray-300 hover:bg-red-500/20 hover:text-white transition"
          >
            <HiLogout className="text-xl" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Section */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">

        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-5 md:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="md:hidden text-2xl text-[#173D34]"
            >
              <HiMenuAlt2 />
            </button>

            <div>
              <h2 className="text-lg font-semibold text-gray-800">
                Authority Dashboard
              </h2>
              <p className="text-sm text-gray-500">
                Road Safety Management Platform
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-semibold text-gray-800">
                {user?.userName || "Authority"}
              </p>
              <p className="text-xs text-[#26745B]">Authority</p>
            </div>

            <div className="w-10 h-10 rounded-full bg-[#E5F1EA] text-[#26745B] flex items-center justify-center font-bold">
              {user?.userName?.charAt(0)?.toUpperCase() || "A"}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-5 md:p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/40 z-40 md:hidden"
        />
      )}
    </div>
  );
}

export default AuthorityLayout;
