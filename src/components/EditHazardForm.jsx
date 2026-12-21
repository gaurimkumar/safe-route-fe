
import { useEffect, useState } from "react";
import { Button, Spinner } from "flowbite-react";
import { toast } from "react-toastify";
import { updateHazard } from "../services/allApi";


function EditHazardForm({ report, onClose, onUpdated }) {
  const [title, setTitle] = useState(report.title || "");
  const [category, setCategory] = useState(report.category || "");
  const [description, setDescription] = useState(report.description || "");
  const [location, setLocation] = useState(report.location || "");
  const [latitude, setLatitude] = useState(String(report.latitude ?? ""));
  const [longitude, setLongitude] = useState(String(report.longitude ?? ""));
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [gettingLocation, setGettingLocation] = useState(false);

  useEffect(() => {
    if (!selectedImage) {
      setPreviewUrl("");
      return;
    }

    const url = URL.createObjectURL(selectedImage);
    setPreviewUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [selectedImage]);

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser.");
      return;
    }

    setGettingLocation(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(String(position.coords.latitude));
        setLongitude(String(position.coords.longitude));
        setLocation(
          `Current location (${position.coords.latitude.toFixed(6)}, ${position.coords.longitude.toFixed(6)})`
        );

        setGettingLocation(false);
        toast.success("Location updated successfully");
      },
      (error) => {
        setGettingLocation(false);
        toast.error(
          error.code === 1
            ? "Please allow location access."
            : error.code === 3
            ? "Location request timed out."
            : "Unable to get your location."
        );
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim() || !category || !description.trim() || !location.trim()) {
      toast.error("Please fill all the required fields.");
      return;
    }

    if (latitude === "" || longitude === "") {
      toast.error("Please provide GPS coordinates.");
      return;
    }

    const lat = Number(latitude);
    const lng = Number(longitude);

    if (
      !Number.isFinite(lat) || lat < -90 || lat > 90 ||
      !Number.isFinite(lng) || lng < -180 || lng > 180
    ) {
      toast.error("Please enter valid GPS coordinates.");
      return;
    }

    try {
      setLoading(true);

      const reqBody = new FormData();
      reqBody.append("title", title.trim());
      reqBody.append("category", category);
      reqBody.append("description", description.trim());
      reqBody.append("location", location.trim());
      reqBody.append("latitude", latitude);
      reqBody.append("longitude", longitude);

      if (selectedImage) {
        reqBody.append("image", selectedImage);
      }

      const result = await updateHazard(report._id, reqBody);

      if (result.status === 200) {
        toast.success("Hazard report updated successfully!");
        onUpdated(result.data.hazard);
        onClose();
      } else {
        toast.error(
          result.response?.data?.message || "Unable to update report."
        );
      }
    } catch (error) {
      toast.error("Something went wrong while updating the report.");
    } finally {
      setLoading(false);
    }
  };

  const inputStyle =
    "w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-700 focus:bg-white focus:border-[#26745B] focus:ring-2 focus:ring-[#26745B]/20";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Hazard Title
        </label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className={inputStyle}
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Hazard Category
        </label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className={inputStyle}
        >
          <option value="">Select category</option>
          <option value="Pothole">Pothole</option>
          <option value="Road Damage">Road Damage</option>
          <option value="Water Logging">Water Logging</option>
          <option value="Fallen Tree">Fallen Tree</option>
          <option value="Accident Prone Area">Accident Prone Area</option>
          <option value="Other">Other</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Description
        </label>
        <textarea
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className={`${inputStyle} resize-none`}
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Location
        </label>
        <input
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className={inputStyle}
        />

        <button
          type="button"
          onClick={getCurrentLocation}
          disabled={gettingLocation}
          className="mt-2 text-sm font-semibold text-[#26745B]"
        >
          {gettingLocation ? "Getting location..." : "Use My Current Location"}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Latitude
          </label>
          <input
            type="number"
            step="any"
            value={latitude}
            onChange={(e) => setLatitude(e.target.value)}
            className={inputStyle}
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Longitude
          </label>
          <input
            type="number"
            step="any"
            value={longitude}
            onChange={(e) => setLongitude(e.target.value)}
            className={inputStyle}
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Replace Hazard Image (Optional)
        </label>

        {previewUrl ? (
          <img
            src={previewUrl}
            alt="New hazard preview"
            className="w-full h-44 object-cover rounded-xl mb-3"
          />
        ) : report.image ? (
          <img
            src={`http://localhost:3000${report.image}`}
            alt="Current hazard"
            className="w-full h-44 object-cover rounded-xl mb-3"
          />
        ) : null}

        <input
          type="file"
          accept="image/*"
          onChange={(e) => setSelectedImage(e.target.files[0] || null)}
          className="w-full text-sm"
        />
      </div>

      <div className="flex justify-end gap-3 pt-3">
        <Button color="light" type="button" onClick={onClose}>
          Cancel
        </Button>

        <Button
          type="submit"
          disabled={loading}
          className="bg-[#26745B] hover:bg-[#173D34]"
        >
          {loading ? (
            <>
              <Spinner size="sm" className="mr-2" />
              Saving...
            </>
          ) : (
            "Save Changes"
          )}
        </Button>
      </div>

    </form>
  );
}

export default EditHazardForm;
