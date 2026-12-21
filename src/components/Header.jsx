
import { useEffect, useState } from "react";
import { Avatar } from "flowbite-react";
import {
  HiBell,
  HiMenuAlt2,
  HiSearch
} from "react-icons/hi";
import { useNavigate } from "react-router-dom";
import { getProfile } from "../services/allApi";

function Header() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);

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

  useEffect(() => {
    fetchUser();

    // Refresh header when profile is updated
    window.addEventListener("profileUpdated", fetchUser);

    return () => {
      window.removeEventListener("profileUpdated", fetchUser);
    };
  }, []);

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

        {/* Notification */}
        <div className="relative cursor-pointer">
          <HiBell className="text-2xl text-gray-600" />

          <span className="absolute -top-1 -right-1 bg-red-500 w-2.5 h-2.5 rounded-full"></span>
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
