import { useState } from "react";
import { Card, Button, TextInput, Spinner } from "flowbite-react";
import {
  HiCloud,
  HiLocationMarker,
  HiPhone,
  HiSearch,
  HiExclamationCircle,
  HiOutlineArrowRight,
  HiRefresh,
} from "react-icons/hi";
import { toast } from "react-toastify";
import { getNearbyFacilities as getNearbyFacilitiesAPI } from "../services/allApi";

const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;

  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const getWeatherCondition = (code) => {
  if (code === 0) return "Clear Sky";
  if ([1, 2, 3].includes(code)) return "Partly Cloudy";
  if ([45, 48].includes(code)) return "Foggy";
  if ([51, 53, 55, 56, 57].includes(code)) return "Drizzle";
  if ([61, 63, 65, 66, 67].includes(code)) return "Rainy";
  if ([71, 73, 75, 77].includes(code)) return "Snow";
  if ([80, 81, 82].includes(code)) return "Rain Showers";
  if ([95, 96, 99].includes(code)) return "Thunderstorm";
  return "Weather Unavailable";
};

function EmergencyWeather() {
  const [weather, setWeather] = useState(null);
  const [location, setLocation] = useState("Location not selected");
  const [loading, setLoading] = useState(false);

  const [facilities, setFacilities] = useState([]);
  const [facilityLoading, setFacilityLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");



const getNearbyFacilities = async (latitude, longitude) => {
  setFacilityLoading(true);

  try {
  const response = await getNearbyFacilitiesAPI(latitude, longitude);

    if (response?.status !== 200) {
      throw new Error(
        response?.response?.data?.message ||
        "Unable to retrieve nearby facilities"
      );
    }

    const facilityData = response.data.facilities || [];

    const results = facilityData
      .map((item) => ({
        id: item.id,
        name: item.name,
        type: item.type,

        icon:
          item.type === "Hospital"
            ? "🏥"
            : item.type === "Police Station"
              ? "👮"
              : "🚒",

        latitude: item.latitude,
        longitude: item.longitude,

        distance: calculateDistance(
          latitude,
          longitude,
          item.latitude,
          item.longitude
        ),
      }))
      .sort((a, b) => a.distance - b.distance);

    setFacilities(results);

    if (results.length === 0) {
      toast.info("No emergency facilities found within 10 km");
    } else {
      toast.success(`${results.length} facilities found!`);
    }
  } catch (error) {
    console.error("Facility loading error:", error);

    setFacilities([]);

    toast.error(
      error.message || "Unable to load nearby facilities."
    );
  } finally {
    setFacilityLoading(false);
  }
};



  const getLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser");
      return;
    }

    setLoading(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        try {
          // Fetch weather
          const response = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code&timezone=auto`,
          );

          if (!response.ok) {
            throw new Error("Weather service unavailable");
          }

          const data = await response.json();
          setWeather(data.current);

          // Get location name
          try {
            const locationResponse = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`,
            );

            if (locationResponse.ok) {
              const locationData = await locationResponse.json();

              const address = locationData.address || {};

              setLocation(
                address.city ||
                  address.town ||
                  address.village ||
                  address.suburb ||
                  address.county ||
                  "Current Location",
              );
            } else {
              setLocation("Current Location");
            }
          } catch {
            setLocation("Current Location");
          }

          // Find nearby facilities
          await getNearbyFacilities(latitude, longitude);

          toast.success("Location and weather updated!");
        } catch (error) {
          toast.error("Unable to fetch weather information");
        } finally {
          setLoading(false);
        }
      },
      () => {
        setLoading(false);
        toast.error("Please allow location access in your browser");
      },
      { enableHighAccuracy: true, timeout: 15000 },
    );
  };

  const filteredFacilities = facilities.filter((facility) => {
    const matchesCategory = category === "All" || facility.type === category;

    const matchesSearch = facility.name
      .toLowerCase()
      .includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  const emergencyNumbers = [
    {
      icon: "👮",
      name: "Police",
      description: "Emergency assistance",
      number: "112",
    },
    {
      icon: "🚑",
      name: "Ambulance",
      description: "Medical emergencies",
      number: "108",
    },
    {
      icon: "🚒",
      name: "Fire Service",
      description: "Fire and rescue",
      number: "101",
    },
    {
      icon: "🆘",
      name: "Emergency Help",
      description: "Unified emergency number",
      number: "112",
    },
  ];

  return (
    <div className="space-y-7">
      {/* PAGE HEADER */}
      <div>
        <h1 className="text-2xl font-bold text-[#173D34]">
          Emergency & Weather
        </h1>
        <p className="text-gray-500 mt-1">
          Weather updates and emergency assistance.
        </p>
      </div>

      {/* WEATHER */}
      <div>
        <h2 className="font-bold text-lg mb-4 flex items-center gap-2 text-[#173D34]">
          <HiCloud className="text-[#26745B] text-2xl" />
          Weather Overview
        </h2>

        <Card className="shadow-sm border border-gray-100 p-3">
          <div className="flex flex-col lg:flex-row justify-between gap-6">
            <div className="flex justify-between items-center lg:w-1/3">
              <div>
                <p className="text-sm text-gray-500">Current Weather</p>

                <h2 className="text-5xl font-bold text-[#173D34] mt-3">
                  {weather ? `${weather.temperature_2m}°C` : "--°C"}
                </h2>

                <p className="text-gray-500 mt-2">
                  {weather
                    ? getWeatherCondition(weather.weather_code)
                    : "Click Use My Location"}
                </p>

                <p className="text-sm text-gray-400 mt-2 flex items-center gap-1">
                  <HiLocationMarker />
                  {location}
                </p>
              </div>

              <div className="text-6xl">🌤️</div>
            </div>

            <div className="grid grid-cols-2 gap-4 lg:w-1/2">
              {[
                {
                  name: "Humidity",
                  value: weather ? `${weather.relative_humidity_2m}%` : "--",
                },
                {
                  name: "Wind Speed",
                  value: weather ? `${weather.wind_speed_10m} km/h` : "--",
                },
                {
                  name: "Rainfall",
                  value: weather ? `${weather.precipitation} mm` : "--",
                },
                {
                  name: "Last Updated",
                  value: weather
                    ? new Date(weather.time).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "--",
                },
              ].map((item) => (
                <div key={item.name} className="bg-gray-50 rounded-xl p-4">
                  <p className="text-sm text-gray-500">{item.name}</p>
                  <h3 className="text-xl font-bold text-[#173D34] mt-2">
                    {item.value}
                  </h3>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t pt-4 flex flex-col sm:flex-row justify-between sm:items-center gap-3">
            <p className="text-sm text-gray-500">
              Get weather updates for your current location.
            </p>

            <Button
              size="sm"
              className="bg-[#26745B] p-2"
              onClick={getLocation}
              disabled={loading || facilityLoading}
            >
              {loading ? (
                <>
                  <Spinner size="sm" className="mr-2" />
                  Loading...
                </>
              ) : (
                <>
                  <HiLocationMarker className="mr-2" />
                  Use My Location
                </>
              )}
            </Button>
          </div>
        </Card>
      </div>

      {/* WEATHER ADVISORY */}
      <Card className="bg-orange-50 border border-orange-200 shadow-sm p-2">
        <div className="flex items-start gap-3">
          <HiExclamationCircle className="text-orange-500 text-3xl shrink-0" />

          <div>
            <h3 className="font-bold text-orange-800">Weather Advisory</h3>

            <p className="text-sm text-orange-700 mt-1">
              {weather && weather.precipitation > 0
                ? "Rain is currently reported. Drive carefully and avoid flooded areas."
                : weather && [95, 96, 99].includes(weather.weather_code)
                  ? "Thunderstorm conditions are reported. Avoid exposed roads and drive carefully."
                  : "Always check road conditions before travelling. Drive carefully during adverse weather."}
            </p>
          </div>
        </div>
      </Card>

      {/* EMERGENCY HELPLINES */}
      <div>
        <h2 className="font-bold text-lg mb-4 flex items-center gap-2 text-[#173D34]">
          <HiPhone className="text-[#26745B] text-2xl" />
          Emergency Helplines
        </h2>

        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {emergencyNumbers.map((item) => (
            <Card
              key={item.name}
              className="shadow-sm border border-gray-100 p-3"
            >
              <div className="text-3xl">{item.icon}</div>
              <h3 className="font-bold text-gray-800">{item.name}</h3>
              <p className="text-sm text-gray-500">{item.description}</p>

              <h2 className="text-2xl font-bold text-[#26745B]">
                {item.number}
              </h2>

              <a href={`tel:${item.number}`}>
                <Button size="sm" className="w-full bg-[#26745B] p-1">
                  <HiPhone className="mr-2" />
                  Call Now
                </Button>
              </a>
            </Card>
          ))}
        </div>
      </div>

      {/* NEARBY EMERGENCY FACILITIES */}
      <div>
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 mb-4">
          <div>
            <h2 className="font-bold text-lg text-[#173D34] flex items-center gap-2">
              <HiLocationMarker className="text-[#26745B] text-2xl" />
              Nearby Emergency Facilities
            </h2>

            <p className="text-sm text-gray-500 mt-1">
              Find hospitals, police stations and fire stations nearby.
            </p>
          </div>

          <Button
            color="light"
            size="sm"
            onClick={getLocation}
            disabled={loading || facilityLoading}
          >
            <HiRefresh className="mr-2" />
            Refresh Location
          </Button>
        </div>

        <Card className="shadow-sm border border-gray-100 mb-4 p-3">
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold text-[#173D34]">
                Find Emergency Facilities
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                Search for nearby hospitals, police stations and fire stations.
              </p>
            </div>

            <TextInput
              placeholder="Search hospitals, police stations or fire stations..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full"
              sizing="lg"
              color="gray"
            />

            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase mb-3">
                Filter by Category
              </p>

              <div className="flex flex-wrap gap-2">
                {["All", "Hospital", "Police Station", "Fire Station"].map(
                  (item) => (
                    <button
                      key={item}
                      onClick={() => setCategory(item)}
                      className={`px-5 py-2 rounded-full text-sm font-medium transition ${
                        category === item
                          ? "bg-[#26745B] text-white"
                          : "bg-gray-100 text-gray-600 hover:bg-green-50 hover:text-[#26745B]"
                      }`}
                    >
                      {item === "All"
                        ? "All Facilities"
                        : item === "Hospital"
                          ? "🏥 Hospitals"
                          : item === "Police Station"
                            ? "👮 Police Stations"
                            : "🚒 Fire Stations"}
                    </button>
                  ),
                )}
              </div>
            </div>
          </div>
        </Card>

        {/* FACILITY LIST */}
        <Card className="shadow-sm border border-gray-100 p-3">
          {facilityLoading ? (
            <div className="text-center py-10">
              <Spinner size="xl" color="success" />
              <p className="text-gray-500 mt-3">
                Finding nearby emergency facilities...
              </p>
            </div>
          ) : facilities.length === 0 ? (
            <div className="text-center py-10">
              <HiLocationMarker className="text-5xl text-gray-300 mx-auto" />

              <h3 className="font-bold text-gray-700 mt-3">
                No facilities loaded
              </h3>

              <p className="text-sm text-gray-500 mt-2">
                Click Use My Location to find nearby emergency services.
              </p>
            </div>
          ) : filteredFacilities.length === 0 ? (
            <div className="text-center py-10">
              <HiSearch className="text-4xl text-gray-300 mx-auto" />
              <p className="text-gray-500 mt-3">
                No matching facilities found.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              <p className="text-sm text-gray-500">
                Found {filteredFacilities.length} facilities
              </p>

              {filteredFacilities.map((facility, index) => (
                <div
                  key={facility.id}
                  className={`flex flex-col sm:flex-row justify-between sm:items-center gap-3 ${
                    index !== filteredFacilities.length - 1
                      ? "border-b pb-5"
                      : ""
                  }`}
                >
                  <div className="flex gap-3 items-center">
                    <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center text-2xl">
                      {facility.icon}
                    </div>

                    <div>
                      <h3 className="font-bold text-gray-800">
                        {facility.name}
                      </h3>

                      <p className="text-sm text-gray-500">{facility.type}</p>

                      <p className="text-xs text-gray-400 mt-1">
                        {facility.distance.toFixed(2)} km away
                      </p>
                    </div>
                  </div>

                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${facility.latitude},${facility.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button color="light" size="sm">
                      View Directions
                      <HiOutlineArrowRight className="ml-2" />
                    </Button>
                  </a>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

export default EmergencyWeather;
