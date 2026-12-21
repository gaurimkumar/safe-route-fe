import { useEffect, useState } from "react";
import { Card, Button, Spinner } from "flowbite-react";
import {
  HiLocationMarker,
  HiPencil,
  HiTrash,
  HiClipboardList,
} from "react-icons/hi";
import { toast } from "react-toastify";

import { BaseURL } from "../services/BASEURL";
import { deleteHazard, getMyHazards } from "../services/allApi";
import EditHazardForm from "../components/EditHazardForm";
import { useNavigate } from "react-router-dom";

function MyReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [editingReport, setEditingReport] = useState(null);

  const navigate = useNavigate();

  // Fetch logged-in user's reports
  const fetchMyReports = async () => {
    try {
      setLoading(true);

      const result = await getMyHazards();

      if (result.status === 200) {
        setReports(result.data);
      } else {
        toast.error(
          result.response?.data?.message || "Unable to fetch reports",
        );
      }
    } catch (error) {
      toast.error("Something went wrong while fetching reports");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyReports();
  }, []);

  // Delete report
  const handleDelete = async (id) => {
    try {
      setDeletingId(id);

      const result = await deleteHazard(id);

      if (result.status === 200) {
        toast.success("Hazard report deleted successfully");

        setReports((prevReports) =>
          prevReports.filter((report) => report._id !== id),
        );
      } else {
        toast.error(
          result.response?.data?.message || "Unable to delete report",
        );
      }
    } catch (error) {
      toast.error("Something went wrong while deleting report");
    } finally {
      setDeletingId(null);
    }
  };

  // Status styling
  const getStatusStyle = (status) => {
    switch (status) {
      case "Pending":
        return "bg-orange-100 text-orange-700";

      case "Approved":
        return "bg-blue-100 text-blue-700";

      case "Rejected":
        return "bg-red-100 text-red-700";

      case "Resolved":
        return "bg-green-100 text-green-700";

      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  // Dashboard counts
  const totalReports = reports.length;

  const pendingReports = reports.filter(
    (report) => report.status === "Pending",
  ).length;

  const resolvedReports = reports.filter(
    (report) => report.status === "Resolved",
  ).length;

  return (
    <div className="space-y-6">
      {/* Heading */}
      <div>
        <h1 className="text-2xl font-bold text-[#173D34]">My Reports</h1>

        <p className="text-gray-500 mt-1">
          Manage and track your submitted hazard reports.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid sm:grid-cols-3 gap-4">
        <Card className="border-l-4 border-[#26745B]">
          <p className="text-gray-500 text-sm">Total Reports</p>

          <h2 className="text-3xl font-bold text-[#173D34]">{totalReports}</h2>
        </Card>

        <Card className="border-l-4 border-orange-400">
          <p className="text-gray-500 text-sm">Pending</p>

          <h2 className="text-3xl font-bold text-orange-500">
            {pendingReports}
          </h2>
        </Card>

        <Card className="border-l-4 border-green-500">
          <p className="text-gray-500 text-sm">Resolved</p>

          <h2 className="text-3xl font-bold text-green-600">
            {resolvedReports}
          </h2>
        </Card>
      </div>

      {/* Loading */}
      {loading ? (
        <div className="flex justify-center items-center py-16">
          <Spinner size="xl" color="success" />
          <span className="ml-3 text-gray-500">Loading your reports...</span>
        </div>
      ) : reports.length === 0 ? (
        /* Empty State */
        <Card className="text-center py-10">
          <HiClipboardList className="text-5xl text-gray-300 mx-auto" />

          <h3 className="text-lg font-bold text-gray-700 mt-3">
            No Reports Found
          </h3>

          <p className="text-sm text-gray-500">
            You haven't submitted any hazard reports yet.
          </p>
        </Card>
      ) : (
        /* Reports */
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
          {reports.map((report) => (
            <Card key={report._id} className="p-2">
              <div className="space-y-4">
                {/* Report ID and Status */}
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-400 font-medium">
                    {report.reportId}
                  </span>

                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusStyle(
                      report.status,
                    )}`}
                  >
                    {report.status}
                  </span>
                </div>

                {/* Hazard Image */}
                {report.image && (
                  <img
                    src={`${BaseURL}${report.image}`}
                    alt={report.title}
                    className="w-full h-40 object-cover rounded-xl"
                  />
                )}

                {/* Report Details */}
                <div>
                  <h3 className="font-bold text-lg text-gray-800">
                    {report.title}
                  </h3>

                  <p className="text-sm text-[#26745B] font-medium mt-1">
                    {report.category}
                  </p>
                </div>

                <p className="text-sm text-gray-500 flex items-start gap-2">
                  <HiLocationMarker className="text-[#26745B] text-lg shrink-0" />
                  {report.location}
                </p>

                <p className="text-xs text-gray-400">
                  Reported on:{" "}
                  {new Date(report.createdAt).toLocaleDateString("en-IN")}
                </p>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4 border-t border-gray-100">
                  <Button
                    color="light"
                    size="sm"
                    className="flex-1"
                    disabled={report.status !== "Pending"}
                    onClick={() => setEditingReport(report)}
                  >
                    <HiPencil className="mr-1" />
                    Edit
                  </Button>

                  <Button
                    color="failure"
                    size="sm"
                    disabled={deletingId === report._id}
                    onClick={() => handleDelete(report._id)}
                  >
                    {deletingId === report._id ? (
                      <Spinner size="sm" />
                    ) : (
                      <HiTrash />
                    )}
                  </Button>

                  <Button
                    size="sm"
                    color="light"
                    onClick={() =>
                      navigate("/hazard-details", {
                        state: { id: report._id },
                      })
                    }
                  >
                    View Details
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {editingReport && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">
            <h2 className="text-xl font-bold text-[#173D34] mb-5">
              Edit Hazard Report
            </h2>

            <EditHazardForm
              report={editingReport}
              onClose={() => setEditingReport(null)}
              onUpdated={(updatedReport) => {
                setReports((prev) =>
                  prev.map((item) =>
                    item._id === updatedReport._id ? updatedReport : item,
                  ),
                );
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default MyReports;
