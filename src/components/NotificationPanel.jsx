
import { useEffect, useState } from "react";
import {
  HiBell,
  HiLocationMarker,
  HiCheckCircle
} from "react-icons/hi";
import { getNotifications, markNotificationRead } from "../services/allApi";

function NotificationPanel() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    const result = await getNotifications();

    if (result.status === 200) {
      setNotifications(
        result.data.notifications || result.data
      );
    } else {
      console.log(result);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleRead = async (id) => {
    const result = await markNotificationRead(id);

    if (result.status === 200) {
      setNotifications((prev) =>
        prev.map((item) =>
          item._id === id ? { ...item, isRead: true } : item
        )
      );
    }
  };

  const getIcon = (title) => {
    if (title?.toLowerCase().includes("approved")) {
      return <HiCheckCircle />;
    }

    if (title?.toLowerCase().includes("rejected")) {
      return <HiBell />;
    }

    return <HiLocationMarker />;
  };

  if (loading) {
    return <div className="bg-white rounded-xl border p-5">Loading notifications...</div>;
  }

  return (
    <div className="bg-white rounded-xl border p-5 shadow-sm">

      <h3 className="font-bold text-gray-800 mb-5">
        Recent Notifications
      </h3>

      {notifications.length === 0 ? (
        <p className="text-sm text-gray-500">
          No notifications available.
        </p>
      ) : (
        notifications.map((item) => (
          <div
            key={item._id}
            onClick={() => !item.isRead && handleRead(item._id)}
            className={`flex gap-3 py-4 border-b last:border-0 cursor-pointer ${
              item.isRead ? "opacity-60" : "bg-green-50"
            }`}
          >
            <div className="w-10 h-10 shrink-0 rounded-full flex items-center justify-center text-xl text-green-600 bg-green-100">
              {getIcon(item.title)}
            </div>

            <div className="flex-1">
              <h4 className="text-sm font-semibold text-gray-800">
                {item.title}
              </h4>

              <p className="text-xs text-gray-500 mt-1">
                {item.message}
              </p>

              <p className="text-xs text-gray-400 mt-2">
                {new Date(item.createdAt).toLocaleString()}
              </p>

              {!item.isRead && (
                <span className="text-xs text-green-700 font-semibold">
                  Unread
                </span>
              )}
            </div>
          </div>
        ))
      )}

    </div>
  );
}

export default NotificationPanel;
