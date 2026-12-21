
import { useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap
} from "react-leaflet";
import { Icon, latLngBounds } from "leaflet";
import { useNavigate } from "react-router-dom";
import { Button } from "flowbite-react";
import { BaseURL } from "../services/BASEURL";

const getMarkerColor = (status) => {
  if (status === "Resolved") return "green";
  if (status === "Approved") return "orange";
  if (status === "Rejected") return "grey";
  return "red";
};

// Automatically adjust map to show all hazard markers
function FitHazards({ hazards }) {
  const map = useMap();

  useEffect(() => {
    if (hazards.length === 1) {
      map.setView(hazards[0].position, 15);
    } else if (hazards.length > 1) {
      const bounds = latLngBounds(
        hazards.map((hazard) => hazard.position)
      );

      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 });
    }
  }, [hazards, map]);

  return null;
}

function MapView({ hazards = [] }) {
  const navigate = useNavigate();

  const validHazards = hazards
    .filter((hazard) => {
      const lat = Number(hazard.latitude);
      const lng = Number(hazard.longitude);

      return (
        Number.isFinite(lat) &&
        Number.isFinite(lng) &&
        lat >= -90 &&
        lat <= 90 &&
        lng >= -180 &&
        lng <= 180
      );
    })
    .map((hazard) => ({
      ...hazard,
      position: [
        Number(hazard.latitude),
        Number(hazard.longitude)
      ]
    }));

  const createMarker = (status) => {
    const color = getMarkerColor(status);

    return new Icon({
      iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${color}.png`,
      shadowUrl:
        "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34]
    });
  };

  const defaultCenter = [9.9312, 76.2673];

  return (
    <div className="space-y-3">

      <div className="h-[450px] w-full rounded-xl overflow-hidden border border-gray-200">

        <MapContainer
          center={validHazards[0]?.position || defaultCenter}
          zoom={12}
          scrollWheelZoom={true}
          className="h-full w-full"
        >

          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <FitHazards hazards={validHazards} />

          {validHazards.map((hazard) => (
            <Marker
              key={hazard._id}
              position={hazard.position}
              icon={createMarker(hazard.status)}
            >

              <Popup>
                <div className="space-y-2 min-w-40">

                  <h3 className="font-bold text-[#173D34]">
                    {hazard.title}
                  </h3>

                  <p className="text-sm">
                    {hazard.category}
                  </p>

                  <p className="text-xs text-gray-600">
                    {hazard.location}
                  </p>

                  <p className="text-xs font-semibold">
                    Status: {hazard.status}
                  </p>

                  {hazard.image && (
                    <img
                      src={`${BaseURL}${hazard.image}`}
                      alt={hazard.title}
                      className="w-full h-20 object-cover rounded"
                    />
                  )}

                  <Button
                    size="xs"
                    color="success"
                    onClick={() =>
                      navigate("/hazard-details", {
                        state: { id: hazard._id }
                      })
                    }
                  >
                    View Details
                  </Button>

                </div>
              </Popup>

            </Marker>
          ))}

        </MapContainer>

      </div>

      <div className="flex flex-wrap gap-4 text-xs">
        <span className="text-red-600">● Pending</span>
        <span className="text-orange-500">● Approved</span>
        <span className="text-green-600">● Resolved</span>
        <span className="text-gray-500">● Rejected</span>
      </div>

      <p className="text-sm text-gray-500">
        Showing {validHazards.length} hazard locations on the map.
      </p>

    </div>
  );
}

export default MapView;
