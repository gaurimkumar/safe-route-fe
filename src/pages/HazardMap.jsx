
import { useEffect, useState } from "react";
import { Card, Select, TextInput, Spinner } from "flowbite-react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLocationDot } from "@fortawesome/free-solid-svg-icons";
import { FaSearch } from "react-icons/fa";
import { toast } from "react-toastify";

import MapView from "../components/MapView";
import { getAllHazards } from "../services/allApi";

function HazardMap() {
  const [hazards, setHazards] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");

  const fetchHazards = async () => {
    try {
      const result = await getAllHazards();

      if (result.status === 200) {
        setHazards(result.data);
      } else {
        toast.error(
          result.response?.data?.message || "Unable to fetch hazards"
        );
      }
    } catch (error) {
      toast.error("Something went wrong while loading hazards");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHazards();
  }, []);

  const filteredHazards = hazards.filter((hazard) => {
    const matchesSearch =
      hazard.title?.toLowerCase().includes(search.toLowerCase()) ||
      hazard.location?.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || hazard.category === category;

    const matchesStatus =
      status === "All" || hazard.status === status;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  return (
    <div className="space-y-5">

      <div>
        <h1 className="text-2xl font-bold text-[#173D34]">
          Interactive Hazard Map
        </h1>

        <p className="text-gray-500 mt-1">
          Explore road hazards reported by the community.
        </p>
      </div>

      <Card>
        <div className="grid md:grid-cols-3 gap-4 p-3">

          <TextInput
            icon={FaSearch}
            placeholder="Search location or hazard..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <Select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="All">All Hazard Categories</option>
            <option value="Pothole">Pothole</option>
            <option value="Road Damage">Road Damage</option>
            <option value="Water Logging">Water Logging</option>
            <option value="Fallen Tree">Fallen Tree</option>
            <option value="Accident Prone Area">Accident Prone Area</option>
            <option value="Other">Other</option>
          </Select>

          <Select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
            <option value="Resolved">Resolved</option>
          </Select>

        </div>
      </Card>

      <Card className="p-5">

        <div className="flex justify-between items-center mb-4 flex-wrap gap-2">

          <h2 className="font-bold text-[#173D34]">
            Hazard Locations ({filteredHazards.length})
          </h2>

          <span className="text-sm text-gray-500 flex items-center gap-1">
            <FontAwesomeIcon icon={faLocationDot} />
            Community Reports
          </span>

        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <Spinner size="xl" />
          </div>
        ) : (
          <MapView hazards={filteredHazards} />
        )}

        {!loading && filteredHazards.length === 0 && (
          <p className="text-center text-gray-500 mt-4">
            No hazard reports found.
          </p>
        )}

      </Card>

    </div>
  );
}

export default HazardMap;
