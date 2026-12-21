
import { useEffect, useState } from "react";
import { Avatar, Spinner } from "flowbite-react";
import {
  HiBell,
  HiMenuAlt2,
  HiSearch,
  HiCheckCircle,
  HiX
} from "react-icons/hi";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  getProfile,
  getNotifications,
  markNotificationRead
} from "../services/allApi";

function Header() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notificationLoading, setNotificationLoading] = useState(false);

  // Fetch profile
  const fetchUser = async () => {
    try {
      const response = await getProfile();

      if (response?.status === 200) {
        setUser(response.data);
      }
    } catch (error) {
      console.log("Unable to load header profile:", error);
    }
  };

  // Fetch notifications
  const fetchNotifications = async () => {
    setNotificationLoading(true);

    try {
      const response = await getNotifications();

      if (response?.status === 200) {
        setNotifications(
          Array.isArray(response.data) ? response.data : []
        );
      }
    } catch (error) {
      console.log("Unable to fetch notifications:", error);
    } finally {
      setNotificationLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
    fetchNotifications();

    window.addEventListener("profileUpdated", fetchUser);

    return () => {
      window.removeEventListener("profileUpdated", fetchUser);
    };
  }, []);

  // Unread notification count
  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

  // Open notification dropdown
  const handleBellClick = () => {
    const newState = !showNotifications;
    setShowNotifications(newState);

    if (newState) {
      fetchNotifications();
    }
  };

  // Handle notification click
  const handleNotificationClick = async (notification) => {
    try {
      if (!notification.isRead) {
        const response = await markNotificationRead(notification._id);

        if (response?.status !== 200) {
          toast.error("Unable to mark notification as read.");
          return;
        }

        setNotifications((previous) =>
          previous.map((item) =>
            item._id === notification._id
              ? { ...item, isRead: true }
              : item
          )
        );
      }

      setShowNotifications(false);

      // Navigate according to user role
      const role = String(user?.userType || "").toLowerCase();

      if (role === "authority") {
        navigate("/authority");
      } else if (role === "admin") {
        navigate("/admin");
      } else {
        navigate("/my-reports");
      }

    } catch (error) {
      console.log(error);
      toast.error("Unable to open notification.");
    }
  };

  // Format notification date
  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short"
    });
  };

  const imageURL = user?.profilePic
    ? `http://localhost:3000/uploads/${user.profilePic}`
    : "";

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">

      {/* Left Section */}
      <div className="flex items-center gap-4">

        <button
          type="button"
          className="text-2xl text-gray-600 lg:hidden"
        >
          <HiMenuAlt2 />
        </button>

        <div>
          <h2 className="text-lg font-bold text-[#173D34]">
            Welcome to SafeRoute
          </h2>

          <p className="text-sm text-gray-500">
            Road Safety Management Platform
          </p>
        </div>

      </div>

      {/* Right Section */}
      <div className="flex items-center gap-5">

        {/* Search */}
        <div className="hidden md:flex items-center bg-gray-100 rounded-lg px-3 py-2">
          <HiSearch className="text-gray-400 text-xl" />

          <input
            type="text"
            placeholder="Search here..."
            className="bg-transparent outline-none border-none text-sm ml-2 w-36"
          />
        </div>

        {/* Notification Bell */}
        <div className="relative">

          <button
            type="button"
            onClick={handleBellClick}
            className="relative p-2 rounded-full hover:bg-gray-100 transition"
            title="Notifications"
          >
            <HiBell className="text-2xl text-gray-600" />

            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs min-w-5 h-5 px-1 rounded-full flex items-center justify-center">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}

          </button>

          {/* Notification Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 top-12 w-80 sm:w-96 bg-white rounded-xl shadow-xl border border-gray-200 z-50 overflow-hidden">

              {/* Dropdown Header */}
              <div className="flex items-center justify-between p-4 border-b border-gray-100">

                <div>
                  <h3 className="font-bold text-gray-800">
                    Notifications
                  </h3>

                  <p className="text-xs text-gray-500 mt-1">
                    {unreadCount} unread notifications
                  </p>
                </div>

                <button
                  onClick={() => setShowNotifications(false)}
                  className="text-gray-500 hover:text-red-500"
                >
                  <HiX className="text-xl" />
                </button>

              </div>

              {/* Notification List */}
              <div className="max-h-96 overflow-y-auto">

                {notificationLoading ? (
                  <div className="p-8 text-center">
                    <Spinner color="success" size="xl" />
                    <p className="text-sm text-gray-500 mt-3">
                      Loading notifications...
                    </p>
                  </div>
                ) : notifications.length === 0 ? (

                  <div className="p-8 text-center">
                    <HiBell className="text-4xl text-gray-300 mx-auto mb-3" />

                    <p className="font-medium text-gray-600">
                      No Notifications
                    </p>

                    <p className="text-xs text-gray-400 mt-1">
                      You are all caught up!
                    </p>
                  </div>

                ) : (

                  notifications.map((notification) => (
                    <button
                      key={notification._id}
                      onClick={() =>
                        handleNotificationClick(notification)
                      }
                      className={`w-full text-left p-4 border-b border-gray-100 hover:bg-gray-50 transition ${
                        !notification.isRead
                          ? "bg-green-50"
                          : "bg-white"
                      }`}
                    >

                      <div className="flex items-start gap-3">

                        <div className="bg-green-100 text-[#26745B] rounded-full p-2 mt-1">
                          <HiCheckCircle className="text-lg" />
                        </div>

                        <div className="flex-1 min-w-0">

                          <div className="flex justify-between items-start gap-2">

                            <h4 className="text-sm font-semibold text-gray-800">
                              {notification.title}
                            </h4>

                            {!notification.isRead && (
                              <span className="w-2 h-2 bg-green-600 rounded-full mt-1 shrink-0"></span>
                            )}

                          </div>

                          <p className="text-sm text-gray-600 mt-1">
                            {notification.message}
                          </p>

                          {notification.reportId && (
                            <p className="text-xs text-[#26745B] mt-2">
                              Report ID: {notification.reportId}
                            </p>
                          )}

                          <p className="text-xs text-gray-400 mt-2">
                            {formatDate(notification.createdAt)}
                          </p>

                        </div>

                      </div>

                    </button>
                  ))

                )}

              </div>

              {/* Dropdown Footer */}
              {notifications.length > 0 && (
                <div className="p-3 text-center bg-gray-50">
                  <button
                    onClick={() => {
                      setShowNotifications(false);

                      const role = String(
                        user?.userType || ""
                      ).toLowerCase();

                      navigate(
                        role === "authority"
                          ? "/authority"
                          : role === "admin"
                          ? "/admin"
                          : "/my-reports"
                      );
                    }}
                    className="text-sm font-semibold text-[#26745B] hover:underline"
                  >
                    View Related Reports
                  </button>
                </div>
              )}

            </div>
          )}

        </div>

        {/* Dynamic Profile */}
        <button
          type="button"
          onClick={() => navigate("/profile")}
          className="flex items-center gap-3 text-left hover:bg-gray-50 rounded-lg p-2 transition"
        >

          <Avatar
            img={imageURL || undefined}
            rounded
            size="md"
          />

          <div className="hidden sm:block">

            <p className="text-sm font-semibold text-gray-800">
              {user?.userName || "Loading..."}
            </p>

            <p className="text-xs text-gray-500 capitalize">
              {user?.userType || ""}
            </p>

          </div>

        </button>

      </div>

    </header>
  );
}

export default Header;
