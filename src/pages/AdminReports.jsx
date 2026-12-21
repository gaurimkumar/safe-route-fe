
import { useEffect, useState } from "react";
import { Card, Button, Spinner } from "flowbite-react";
import {
  HiEye,
  HiCheckCircle,
  HiXCircle,
  HiDocumentText,
  HiSearch,
  HiClipboardCheck
} from "react-icons/hi";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import { getAllHazards, reviewHazard } from "../services/allApi";

function AdminReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [remarks, setRemarks] = useState({});
  const [processingId, setProcessingId] = useState(null);

  const navigate = useNavigate();

  // Fetch all reports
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

  // Approve or Reject report
  const handleReview = async (id, decision) => {
    try {
      setProcessingId(id);

      const result = await reviewHazard(id, {
        decision,
        remarks: remarks[id] || ""
      });

      if (result.status === 200) {
        toast.success(result.data.message || "Report updated successfully");

        setReports((prevReports) =>
          prevReports.map((report) =>
            report._id === id ? result.data.hazard : report
          )
        );

        setRemarks((prev) => ({
          ...prev,
          [id]: ""
        }));
      } else {
        toast.error(
          result.response?.data?.message || "Unable to update report"
        );
      }
    } catch (error) {
      toast.error("Something went wrong");
    } finally {
      setProcessingId(null);
    }
  };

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

  // Status styles
  const getStatusStyle = (status) => {
    switch (status) {
      case "Pending":
        return "bg-amber-50 text-amber-700 border border-amber-200";

      case "Approved":
        return "bg-blue-50 text-blue-700 border border-blue-200";

      case "Resolved":
        return "bg-green-50 text-green-700 border border-green-200";

      case "Rejected":
        return "bg-red-50 text-red-700 border border-red-200";

      default:
        return "bg-gray-50 text-gray-700 border border-gray-200";
    }
  };

  // Loading
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <Spinner size="xl" color="success" />
        <p className="text-gray-500 text-sm">Loading hazard reports...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Page Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#173D34] flex items-center gap-2">
            <HiClipboardCheck className="text-[#26745B]" />
            Manage Hazard Reports
          </h1>

          <p className="text-gray-500 mt-1">
            Review, approve and reject community-submitted road hazards.
          </p>
        </div>

        <div className="bg-[#EAF3EE] text-[#26745B] px-5 py-3 rounded-xl flex items-center gap-3">
          <HiDocumentText className="text-2xl" />

          <div>
            <p className="text-xs font-medium">Total Reports</p>
            <p className="text-xl font-bold">{reports.length}</p>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-lg">
        <HiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xl" />

        <input
          type="text"
          placeholder="Search by ID, hazard, category or location..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm shadow-sm outline-none transition focus:border-[#26745B] focus:ring-2 focus:ring-[#26745B]/20"
        />
      </div>

      {/* Reports Card */}
      <Card className="border border-gray-100 shadow-sm rounded-2xl">

        {/* Card Heading */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-4">
          <div>
            <h2 className="text-lg font-bold text-[#173D34]">
              Community Hazard Reports
            </h2>

            <p className="text-sm text-gray-500 mt-1">
              Review each report and take appropriate action.
            </p>
          </div>

          <span className="bg-[#EAF3EE] text-[#26745B] px-4 py-2 rounded-lg text-sm font-semibold">
            {filteredReports.length} Reports
          </span>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-xl border border-gray-100">

          <table className="w-full text-sm text-left text-gray-600">

            <thead className="text-xs uppercase bg-[#F0F5F1] text-[#173D34]">
              <tr>
                <th className="px-5 py-4 whitespace-nowrap">Report ID</th>
                <th className="px-5 py-4">Hazard</th>
                <th className="px-5 py-4">Category</th>
                <th className="px-5 py-4">Location</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 min-w-56">Admin Remarks</th>
                <th className="px-5 py-4 min-w-40 text-center">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">

              {filteredReports.length > 0 ? (
                filteredReports.map((report) => (
                  <tr
                    key={report._id}
                    className="bg-white hover:bg-[#F8FBF9] transition-colors"
                  >

                    {/* Report ID */}
                    <td className="px-5 py-5 font-semibold text-[#26745B] whitespace-nowrap">
                      {report.reportId}
                    </td>

                    {/* Hazard */}
                    <td className="px-5 py-5 font-semibold text-gray-800">
                      {report.title}
                    </td>

                    {/* Category */}
                    <td className="px-5 py-5">
                      <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-lg text-xs font-medium">
                        {report.category}
                      </span>
                    </td>

                    {/* Location */}
                    <td className="px-5 py-5 min-w-36">
                      {report.location}
                    </td>

                    {/* Status */}
                    <td className="px-5 py-5">
                      <span
                        className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold ${getStatusStyle(
                          report.status
                        )}`}
                      >
                        {report.status}
                      </span>
                    </td>

                    {/* Admin Remarks */}
                    <td className="px-5 py-5 min-w-56">

                      {report.status === "Pending" ? (
                        <textarea
                          rows="2"
                          placeholder="Write admin remarks..."
                          value={remarks[report._id] || ""}
                          onChange={(e) =>
                            setRemarks((prev) => ({
                              ...prev,
                              [report._id]: e.target.value
                            }))
                          }
                          className="w-full rounded-xl border border-gray-200 bg-gray-50 p-3 text-sm outline-none transition focus:border-[#26745B] focus:bg-white focus:ring-2 focus:ring-[#26745B]/20"
                        />
                      ) : (
                        <span className="text-gray-500 text-sm">
                          {report.adminRemarks || "No remarks"}
                        </span>
                      )}

                    </td>

                    {/* Actions */}
                  
{/* Actions */}
<td className="px-5 py-5 min-w-44">

  <div className="flex flex-col gap-2.5">

    {/* View Details */}
    <button
      onClick={() =>
        navigate("/hazard-details", {
          state: { id: report._id }
        })
      }
      className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-gray-300 bg-white text-gray-700 font-semibold text-sm hover:bg-gray-100 hover:border-gray-400 transition-all duration-200"
    >
      <HiEye className="text-lg" />
      View Details
    </button>

    {report.status === "Pending" ? (
      <>

        {/* Approve */}
        <button
          disabled={processingId !== null}
          onClick={() =>
            handleReview(report._id, "Approved")
          }
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#26745B] text-white font-semibold text-sm shadow-sm hover:bg-[#173D34] hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
        >
          <HiCheckCircle className="text-lg" />

          {processingId === report._id
            ? "Processing..."
            : "Approve"}
        </button>

        {/* Reject */}
        <button
          disabled={processingId !== null}
          onClick={() =>
            handleReview(report._id, "Rejected")
          }
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-red-50 text-red-600 border border-red-200 font-semibold text-sm hover:bg-red-600 hover:text-white hover:border-red-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
        >
          <HiXCircle className="text-lg" />
          Reject
        </button>

      </>
    ) : (
      <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-gray-400 py-2">
        <HiCheckCircle />
        Already reviewed
      </div>
    )}

  </div>

</td>


                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="7"
                    className="text-center py-14"
                  >
                    <HiDocumentText className="text-4xl text-gray-300 mx-auto mb-2" />

                    <p className="font-semibold text-gray-600">
                      No hazard reports found
                    </p>

                    <p className="text-sm text-gray-400 mt-1">
                      Try searching with another keyword.
                    </p>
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

export default AdminReports;
