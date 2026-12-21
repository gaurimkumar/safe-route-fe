
import { useEffect, useState } from "react";
import {
  Card,
  Avatar,
  Button,
  Label,
  Spinner
} from "flowbite-react";

import {
  HiMail,
  HiPhone,
  HiUser,
  HiPencil,
  HiCamera,
  HiSave,
  HiX
} from "react-icons/hi";

import { getProfile, updateProfile } from "../services/allApi";
import { toast } from "react-toastify";

function Profile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState("");

  const [formData, setFormData] = useState({
    userName: "",
    phone: "",
    bio: "",
    profilePic: null
  });

  // Fetch profile
  const fetchProfile = async () => {
    try {
      const response = await getProfile();

      if (response?.status === 200) {
        const data = response.data;

        setUser(data);

        setFormData({
          userName: data.userName || "",
          phone: data.phone || "",
          bio: data.bio || "",
          profilePic: null
        });
      } else {
        toast.error(
          response?.response?.data?.message || "Unable to load profile"
        );
      }
    } catch (error) {
      console.log(error);
      toast.error("Unable to load profile");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // Handle profile picture
  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (file) {
      if (!file.type.startsWith("image/")) {
        return toast.error("Please select a valid image");
      }

      if (file.size > 5 * 1024 * 1024) {
        return toast.error("Image size should be less than 5 MB");
      }

      setFormData({
        ...formData,
        profilePic: file
      });

      setPreview(URL.createObjectURL(file));
    }
  };

  // Update profile
  const handleUpdate = async (e) => {
    e.preventDefault();

    if (!formData.userName.trim()) {
      return toast.error("Name is required");
    }

    const data = new FormData();

    data.append("userName", formData.userName.trim());
    data.append("phone", formData.phone);
    data.append("bio", formData.bio);

    if (formData.profilePic) {
      data.append("profilePic", formData.profilePic);
    }

    setSaving(true);

    try {
      const response = await updateProfile(data);

      if (response?.status === 200) {
        toast.success("Profile updated successfully!");

        setEditing(false);
        window.dispatchEvent(new Event("profileUpdated"));

        if (preview) {
          URL.revokeObjectURL(preview);
          setPreview("");
        }

        await fetchProfile();
      } else {
        toast.error(
          response?.response?.data?.message || "Profile update failed"
        );
      }
    } catch (error) {
      console.log(error);
      toast.error("Unable to update profile");
    } finally {
      setSaving(false);
    }
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditing(false);

    if (preview) {
      URL.revokeObjectURL(preview);
    }

    setPreview("");

    setFormData({
      userName: user.userName || "",
      phone: user.phone || "",
      bio: user.bio || "",
      profilePic: null
    });
  };

  // Loading
  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Spinner size="xl" color="success" />
      </div>
    );
  }

  // No profile
  if (!user) {
    return (
      <div className="bg-white rounded-xl p-8 text-center border border-gray-200">
        <p className="text-red-500 font-medium">
          Profile not found.
        </p>
      </div>
    );
  }

  const imageURL =
    preview ||
    (user.profilePic
      ? `http://localhost:3000/uploads/${user.profilePic}`
      : "");

  // Reusable input styling
  const inputClass =
    "w-full h-12 pl-10 pr-4 rounded-lg border border-gray-300 bg-white text-gray-800 text-sm outline-none transition focus:border-[#26745B] focus:ring-2 focus:ring-[#26745B]/20";

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-8">

      {/* Page heading */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

        <div>
          <h1 className="text-2xl font-bold text-[#173D34]">
            My Profile
          </h1>

          <p className="text-sm text-gray-500 mt-1">
            Manage your personal account information.
          </p>
        </div>

        {!editing && (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="flex items-center justify-center gap-2 px-5 py-2.5 bg-[#26745B] hover:bg-[#173D34] text-white rounded-lg text-sm font-semibold shadow-sm transition"
          >
            <HiPencil className="text-lg" />
            Edit Profile
          </button>
        )}

      </div>

      {/* Profile card */}
      <Card className="border border-gray-200 shadow-sm rounded-xl">

        {/* Profile header */}
        <div className="flex flex-col sm:flex-row items-center gap-5">

          <div className="relative">

            <Avatar
              img={imageURL || undefined}
              rounded
              size="xl"
            />

            {editing && (
              <label
                title="Change profile picture"
                className="absolute bottom-0 right-0 bg-[#26745B] hover:bg-[#173D34] text-white p-2.5 rounded-full cursor-pointer shadow-md transition"
              >
                <HiCamera className="text-lg" />

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            )}

          </div>

          <div className="text-center sm:text-left">

            <h2 className="text-xl font-bold text-[#173D34]">
              {user.userName}
            </h2>

            <p className="text-sm text-[#26745B] capitalize font-medium mt-1">
              {user.userType}
            </p>

            <p className="text-sm text-gray-500 mt-1">
              {user.email}
            </p>

            {editing && (
              <p className="text-xs text-gray-400 mt-2">
                Click the camera icon to change your picture (max 5 MB).
              </p>
            )}

          </div>

        </div>

        <hr className="my-5 border-gray-200" />

        {/* Personal information */}
        <form onSubmit={handleUpdate} className="space-y-6">

          <div className="flex items-center justify-between">

            <h3 className="text-lg font-bold text-[#173D34]">
              Personal Information
            </h3>

            {editing && (
              <span className="text-xs font-medium text-[#26745B] bg-green-50 px-3 py-1.5 rounded-full">
                Editing mode
              </span>
            )}

          </div>

          {/* Full name */}
          <div className="space-y-2">

            <Label
              htmlFor="userName"
              value="Full Name"
              className="font-semibold text-gray-700"
            />

            {editing ? (
              <div className="relative">

                <HiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg pointer-events-none" />

                <input
                  id="userName"
                  name="userName"
                  type="text"
                  value={formData.userName}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                  className={inputClass}
                />

              </div>
            ) : (
              <div className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-sm text-gray-700">
                {user.userName}
              </div>
            )}

          </div>

          {/* Email */}
          <div className="space-y-2">

            <Label
              htmlFor="email"
              value="Email Address"
              className="font-semibold text-gray-700"
            />

            <div className="relative">

              <HiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg pointer-events-none" />

              <input
                id="email"
                type="email"
                value={user.email}
                disabled
                className="w-full h-12 pl-10 pr-4 rounded-lg border border-gray-200 bg-gray-100 text-gray-500 text-sm cursor-not-allowed outline-none"
              />

            </div>

            <p className="text-xs text-gray-400">
              Email address cannot be changed.
            </p>

          </div>

          {/* Phone */}
          <div className="space-y-2">

            <Label
              htmlFor="phone"
              value="Phone Number"
              className="font-semibold text-gray-700"
            />

            {editing ? (
              <div className="relative">

                <HiPhone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg pointer-events-none" />

                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Enter your phone number"
                  className={inputClass}
                />

              </div>
            ) : (
              <div className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-sm text-gray-700">
                {user.phone || "Not provided"}
              </div>
            )}

          </div>

          {/* Bio */}
          <div className="space-y-2">

            <Label
              htmlFor="bio"
              value="Bio"
              className="font-semibold text-gray-700"
            />

            {editing ? (
              <textarea
                id="bio"
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                rows={4}
                placeholder="Tell us something about yourself..."
                className="w-full min-h-28 p-4 rounded-lg border border-gray-300 bg-white text-gray-800 text-sm outline-none resize-y transition focus:border-[#26745B] focus:ring-2 focus:ring-[#26745B]/20"
              />
            ) : (
              <div className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-sm text-gray-700 min-h-16">
                {user.bio || "No bio added"}
              </div>
            )}

          </div>

          {/* Action buttons */}
          {editing && (
            <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-5 border-t border-gray-100">

              <button
                type="button"
                onClick={cancelEdit}
                disabled={saving}
                className="flex items-center justify-center gap-2 px-5 py-2.5 border border-gray-300 text-gray-600 hover:bg-gray-100 rounded-lg text-sm font-semibold transition disabled:opacity-50"
              >
                <HiX className="text-lg" />
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="flex items-center justify-center gap-2 px-5 py-2.5 bg-[#26745B] hover:bg-[#173D34] text-white rounded-lg text-sm font-semibold shadow-sm transition disabled:opacity-60"
              >
                <HiSave className="text-lg" />
                {saving ? "Saving Changes..." : "Save Changes"}
              </button>

            </div>
          )}

        </form>

      </Card>

    </div>
  );
}

export default Profile;
