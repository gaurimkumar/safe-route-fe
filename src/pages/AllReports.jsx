
import { useEffect, useState } from "react";
import { Card, Button, Spinner } from "flowbite-react";
import { HiEye } from "react-icons/hi";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import SearchFilter from "../components/SearchFilter";
import { getAllHazards } from "../services/allApi";

function AllReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const navigate = useNavigate();

  // Fetch all community reports
  const fetchReports = async () => {
    try {
      setLoading(true);

      const result = await getAllHazards();

      if (result.status === 200) {
        setReports(result.data);
      } else {
        toast.error(
          result.response?.data?.message || "Unable to fetch reports"
        );
      }
    } catch (error) {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  // Search reports
  const filteredReports = reports.filter((report) => {
    const searchText = search.toLowerCase();

    return (
      report.title?.toLowerCase().includes(searchText) ||
      report.category?.toLowerCase().includes(searchText) ||
      report.location?.toLowerCase().includes(searchText) ||
      report.reportId?.toLowerCase().includes(searchText)
    );
  });

  // Status colors
  const getStatusStyle = (status) => {
    switch (status) {
      case "Pending":
        return "bg-orange-100 text-orange-700";

      case "Approved":
        return "bg-blue-100 text-blue-700";

      case "Resolved":
        return "bg-green-100 text-green-700";

      case "Rejected":
        return "bg-red-100 text-red-700";

      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner size="xl" color="success" />
      </div>
    );
  }

  return (
    <div className="space-y-5">

      <div>
        <h1 className="text-2xl font-bold text-[#173D34]">
          All Hazard Reports
        </h1>

        <p className="text-gray-500 mt-1">
          View community-submitted road hazard reports.
        </p>
      </div>

      {/* Search */}
      <div className="max-w-md">
        <input
          type="text"
          placeholder="Search by ID, hazard, category or location..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-lg border border-gray-300 p-3 focus:border-[#26745B] focus:ring-[#26745B]"
        />
      </div>

      <Card className="shadow-sm border border-gray-100 p-3">

        <div className="flex justify-between items-center mb-4">
          <h2 className="font-bold text-lg text-[#173D34]">
            Community Reports
          </h2>

          <span className="text-sm text-gray-500">
            {filteredReports.length} Reports
          </span>
        </div>

        <div className="overflow-x-auto">

          <table className="w-full text-sm text-left text-gray-600">

            <thead className="text-xs uppercase bg-gray-50 text-gray-700">
              <tr>
                <th className="px-6 py-4">Report ID</th>
                <th className="px-6 py-4">Hazard</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Location</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200">

              {filteredReports.length > 0 ? (

                filteredReports.map((report) => (

                  <tr
                    key={report._id}
                    className="bg-white hover:bg-gray-50"
                  >

                    <td className="px-6 py-4 font-medium text-gray-900">
                      {report.reportId}
                    </td>

                    <td className="px-6 py-4">
                      {report.title}
                    </td>

                    <td className="px-6 py-4">
                      {report.category}
                    </td>

                    <td className="px-6 py-4">
                      {report.location}
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap">
                      {new Date(report.createdAt).toLocaleDateString("en-IN")}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusStyle(report.status)}`}
                      >
                        {report.status}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <Button
                        size="xs"
                        color="light"
                        onClick={() =>
                          navigate("/hazard-details", {
                            state: { id: report._id }
                          })
                        }
                      >
                        <HiEye className="mr-1 h-4 w-4" />
                        View
                      </Button>
                    </td>

                  </tr>

                ))

              ) : (

                <tr>
                  <td
                    colSpan="7"
                    className="text-center py-10 text-gray-500"
                  >
                    No hazard reports found.
                  </td>
                </tr>

              )}

            </tbody>

          </table>

        </div>

      </Card>

    </div>
  );
}

export default AllReports;
