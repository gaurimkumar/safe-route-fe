
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  HiClipboardList,
  HiClock,
  HiCheckCircle,
  HiLocationMarker,
  HiTag,
  HiRefresh,
  HiEye,
  HiXCircle
} from "react-icons/hi";
import { Spinner } from "flowbite-react";
import { toast } from "react-toastify";
import { getAssignedReports } from "../services/allApi";

function AuthorityDashboard() {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const navigate = useNavigate();

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("All");

  const fetchAssignedReports = async () => {
    setLoading(true);

    try {
      const result = await getAssignedReports();

      if (result.status === 200) {
        setReports(Array.isArray(result.data) ? result.data : []);
      } else {
        toast.error(
          result.response?.data?.message || "Failed to fetch assigned reports."
        );
      }
    } catch (error) {
      console.log(error);
      toast.error("Something went wrong while fetching reports.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignedReports();
  }, []);

  // Report categories
  const rejectedReports = reports.filter(
    (report) => report.authority?.responseStatus === "Rejected"
  );

  const completedReports = reports.filter(
    (report) => report.authority?.repairStatus === "Resolved"
  );

  const pendingReports = reports.filter(
    (report) =>
      report.authority?.responseStatus !== "Rejected" &&
      report.authority?.repairStatus !== "Resolved"
  );

  // Filter reports based on selected category
  const filteredReports =
    selectedCategory === "Pending"
      ? pendingReports
      : selectedCategory === "Completed"
      ? completedReports
      : selectedCategory === "Rejected"
      ? rejectedReports
      : reports;

  const getStatus = (report) => {
    if (report.authority?.responseStatus === "Rejected") {
      return "Rejected";
    }

    if (report.authority?.repairStatus === "Resolved") {
      return "Resolved";
    }

    if (report.authority?.repairStatus === "In Progress") {
      return "In Progress";
    }

    if (report.authority?.responseStatus === "Acknowledged") {
      return "Accepted";
    }

    return "Pending";
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "Resolved":
        return "bg-green-100 text-green-700";
      case "Rejected":
        return "bg-red-100 text-red-700";
      case "In Progress":
        return "bg-blue-100 text-blue-700";
      case "Accepted":
        return "bg-purple-100 text-purple-700";
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  const statCards = [
    {
      title: "All Reports",
      count: reports.length,
      icon: <HiClipboardList />,
      color: "bg-blue-100 text-blue-600",
      category: "All"
    },
    {
      title: "Pending Reports",
      count: pendingReports.length,
      icon: <HiClock />,
      color: "bg-yellow-100 text-yellow-600",
      category: "Pending"
    },
    {
      title: "Completed Reports",
      count: completedReports.length,
      icon: <HiCheckCircle />,
      color: "bg-green-100 text-green-600",
      category: "Completed"
    },
    {
      title: "Rejected Reports",
      count: rejectedReports.length,
      icon: <HiXCircle />,
      color: "bg-red-100 text-red-600",
      category: "Rejected"
    }
  ];

  return (
    <div className="space-y-8">

      {/* Welcome Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#173D34]">
            Welcome, {user?.userName || "Authority"}!
          </h1>

          <p className="text-gray-500 mt-2">
            Manage your assigned road hazard reports and track repair progress.
          </p>
        </div>

        <button
          onClick={fetchAssignedReports}
          disabled={loading}
          className="flex items-center justify-center gap-2 bg-[#26745B] hover:bg-[#173D34] text-white px-5 py-2.5 rounded-lg transition disabled:opacity-60"
        >
          <HiRefresh className="text-lg" />
          Refresh Reports
        </button>
      </div>

      {/* Clickable Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

        {statCards.map((card) => (
          <button
            key={card.category}
            onClick={() => setSelectedCategory(card.category)}
            className={`text-left bg-white rounded-xl p-6 shadow-sm border-2 transition hover:shadow-md ${
              selectedCategory === card.category
                ? "border-[#26745B]"
                : "border-gray-100"
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">{card.title}</p>

                <h2 className="text-3xl font-bold text-gray-800 mt-2">
                  {card.count}
                </h2>
              </div>

              <div className={`${card.color} p-3 rounded-lg text-2xl`}>
                {card.icon}
              </div>
            </div>

            <p className="text-xs text-[#26745B] mt-4 font-medium">
              Click to view reports →
            </p>
          </button>
        ))}

      </div>

      {/* Reports Section */}
      <div>
        <div className="mb-5">
          <h2 className="text-xl font-bold text-[#173D34]">
            {selectedCategory === "All"
              ? "All Assigned Reports"
              : `${selectedCategory} Reports`}
          </h2>

          <p className="text-gray-500 text-sm mt-1">
            {selectedCategory === "All"
              ? "All reports assigned to your Authority account."
              : `Showing ${filteredReports.length} ${selectedCategory.toLowerCase()} report(s).`}
          </p>
        </div>

        {loading ? (
          <div className="bg-white rounded-xl p-12 text-center shadow-sm border border-gray-100">
            <Spinner color="success" size="xl" />
            <p className="text-gray-500 mt-3">
              Loading assigned reports...
            </p>
          </div>
        ) : filteredReports.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-10 text-center">
            <HiClipboardList className="text-5xl text-gray-300 mx-auto mb-4" />

            <h3 className="text-lg font-semibold text-gray-700">
              No {selectedCategory === "All" ? "Assigned" : selectedCategory} Reports
            </h3>

            <p className="text-gray-500 text-sm mt-2">
              Reports in this category will appear here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

            {filteredReports.map((report) => {
              const status = getStatus(report);

              return (
                <div
                  key={report._id}
                  className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition"
                >
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-gray-800">
                        {report.title}
                      </h3>

                      <p className="text-xs text-gray-400 mt-1">
                        Report ID: {report.reportId}
                      </p>
                    </div>

                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${getStatusStyle(status)}`}
                    >
                      {status}
                    </span>
                  </div>

                  <div className="space-y-3 text-sm text-gray-600">

                    <p className="flex items-center gap-2">
                      <HiTag className="text-[#26745B] text-lg" />
                      {report.category}
                    </p>

                    <p className="flex items-center gap-2">
                      <HiLocationMarker className="text-[#26745B] text-lg" />
                      {report.location}
                    </p>

                    <div className="border-t border-gray-100 pt-3">
                      <p className="text-gray-500 text-xs mb-1">
                        Department
                      </p>
                      <p className="font-medium text-gray-700">
                        {report.authority?.department || "Not specified"}
                      </p>
                    </div>

                    <div>
                      <p className="text-gray-500 text-xs mb-1">
                        Admin Remarks
                      </p>
                      <p className="text-gray-700">
                        {report.authority?.remarks || "No remarks provided."}
                      </p>
                    </div>

                    {status === "Rejected" && (
                      <div className="bg-red-50 rounded-lg p-3">
                        <p className="text-red-700 text-xs font-semibold mb-1">
                          Rejection Reason
                        </p>
                        <p className="text-red-700">
                          {report.authority?.repairRemarks ||
                            report.authority?.remarks ||
                            "No rejection reason provided."}
                        </p>
                      </div>
                    )}

                  </div>

                  {/* View Details */}
                  <div className="border-t border-gray-100 mt-5 pt-4">
                    <button
                      onClick={() =>
                        navigate(`/authority-report/${report._id}`)
                      }
                      className="w-full flex items-center justify-center gap-2 bg-[#173D34] hover:bg-[#26745B] text-white py-2.5 rounded-lg font-medium transition"
                    >
                      <HiEye className="text-lg" />
                      View Details
                    </button>
                  </div>

                </div>
              );
            })}

          </div>
        )}
      </div>

    </div>
  );
}

export default AuthorityDashboard;
