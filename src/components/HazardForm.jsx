import { useState, useEffect } from "react";
import {
  faImage,
  faLocationCrosshairs,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Button } from "flowbite-react";
import { toast } from "react-toastify";
import { addHazard } from "../services/allApi";

function HazardForm() {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");

  const [loading, setLoading] = useState(false);

  const [selectedImage, setSelectedImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");

  const [location, setLocation] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [loadingLocation, setLoadingLocation] = useState(false);

  useEffect(() => {
    if (!selectedImage) {
      setPreviewUrl("");
      return;
    }

    const imageUrl = URL.createObjectURL(selectedImage);
    setPreviewUrl(imageUrl);

    return () => URL.revokeObjectURL(imageUrl);
  }, [selectedImage]);

  // Get current location
  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser.");
      return;
    }

    setLoadingLocation(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        setLatitude(lat);
        setLongitude(lng);

        setLocation(`Current location (${lat.toFixed(6)}, ${lng.toFixed(6)})`);

        setLoadingLocation(false);
        toast.success("Current location fetched successfully!");
      },
      (error) => {
        setLoadingLocation(false);

        if (error.code === error.PERMISSION_DENIED) {
          toast.error(
            "Location permission denied. Allow location access in your browser.",
          );
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          toast.error("Location information is unavailable.");
        } else if (error.code === error.TIMEOUT) {
          toast.error("Location request timed out. Please try again.");
        } else {
          toast.error("Unable to get your current location.");
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 0,
      },
    );
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (file) {
      setSelectedImage(file);
    }
  };

  const inputStyle =
    "w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-700 text-sm outline-none transition-all duration-200 focus:bg-white focus:border-[#26745B] focus:ring-2 focus:ring-[#26745B]/20 placeholder:text-gray-400";

  const labelStyle = "block mb-2 text-sm font-semibold text-gray-700";

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title || !category || !description || !location) {
      toast.error("Please fill all the fields");
      return;
    }

    if (latitude === "" || longitude === "") {
      toast.error("Please get your current location first");
      return;
    }

    if (!selectedImage) {
      toast.error("Please upload a hazard image");
      return;
    }

    try {
      setLoading(true);

      const reqBody = new FormData();

      reqBody.append("title", title);
      reqBody.append("category", category);
      reqBody.append("description", description);
      reqBody.append("location", location);
      reqBody.append("latitude", latitude);
      reqBody.append("longitude", longitude);
      reqBody.append("image", selectedImage);

      const result = await addHazard(reqBody);

      if (result.status === 201) {
        toast.success("Hazard report submitted successfully!");

        setTitle("");
        setCategory("");
        setDescription("");
        setLocation("");
        setLatitude("");
        setLongitude("");
        setSelectedImage(null);

        const fileInput = document.getElementById("pic");
        if (fileInput) fileInput.value = "";
      } else {
        toast.error(
          result.response?.data?.message || "Failed to submit report",
        );
      }
    } catch (error) {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 p-6">
      <div>
        <label className={labelStyle}>Hazard Title</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter hazard title"
          className={inputStyle}
        />
      </div>

      <div>
        <label className={labelStyle}>Hazard Category</label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className={inputStyle}
        >
          <option value="">Select hazard category</option>
          <option value="Pothole">Pothole</option>
          <option value="Road Damage">Road Damage</option>
          <option value="Water Logging">Water Logging</option>
          <option value="Fallen Tree">Fallen Tree</option>
          <option value="Accident Prone Area">Accident Prone Area</option>
          <option value="Other">Other</option>
        </select>
      </div>

      <div>
        <label className={labelStyle}>Description</label>
        <textarea
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe the road hazard..."
          className={`${inputStyle} resize-none`}
        />
      </div>

      {/* Location */}
      <div>
        <label className={labelStyle}>Location</label>

        <input
          type="text"
          placeholder="Enter road name or area"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className={inputStyle}
        />

        <button
          type="button"
          onClick={getCurrentLocation}
          disabled={loadingLocation}
          className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-[#26745B] hover:text-[#173D34] disabled:opacity-50"
        >
          <FontAwesomeIcon icon={faLocationCrosshairs} />
          {loadingLocation ? "Getting location..." : "Use My Current Location"}
        </button>

        {latitude !== "" && longitude !== "" && (
          <div className="mt-3 bg-green-50 border border-green-200 rounded-lg p-3">
            <p className="text-sm text-green-800 font-semibold">
              Location detected successfully
            </p>
            <p className="text-xs text-gray-600 mt-1">Latitude: {latitude}</p>
            <p className="text-xs text-gray-600">Longitude: {longitude}</p>
          </div>
        )}
      </div>

      {/* Image Upload */}
      <div>
        <label className={labelStyle}>Hazard Image</label>

        <label htmlFor="pic">
          <div className="border-2 border-dashed border-gray-300 bg-gray-50 rounded-xl p-6 text-center cursor-pointer hover:border-[#26745B] hover:bg-green-50/40 transition-all">
            
              {previewUrl && selectedImage ? (
              <div>
                <img
                  src={previewUrl}
                  alt="Hazard Preview"
                  className="w-full max-h-64 object-contain rounded-lg mx-auto"
                />

                <p className="text-sm text-green-700 font-semibold mt-3">
                  Selected: {selectedImage.name}
                </p>

                <p className="text-xs text-gray-400 mt-1">
                  Click to change image
                </p>
              </div>
            ) : (
              <>
                <FontAwesomeIcon
                  className="text-4xl text-gray-400"
                  icon={faImage}
                />

                <p className="text-sm font-medium text-gray-600 mt-3">
                  Upload an image of the hazard
                </p>

                <p className="text-xs text-gray-400 mt-1">
                  Click here to browse your files
                </p>
              </>
            )}

            <input
              type="file"
              accept="image/*"
              id="pic"
              className="hidden"
              onChange={handleImageChange}
            />
          </div>
        </label>
      </div>

      <Button
        type="submit"
        disabled={loading}
        className="w-full bg-[#26745B] hover:bg-[#173D34] py-1 rounded-xl font-semibold"
      >
        {loading ? "Submitting..." : "Submit Hazard Report"}
      </Button>
    </form>
  );
}

export default HazardForm;
