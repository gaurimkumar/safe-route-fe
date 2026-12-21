
import { useEffect, useState } from "react";
import { Card, Spinner } from "flowbite-react";
import { HiEye } from "react-icons/hi";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";

import Statistics from "../components/Statistics";
import Statcard from "../components/Statcard";
import { getDashboardStats } from "../services/allApi";

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  const fetchDashboard = async () => {
    try {
      const result = await getDashboardStats();

      if (result.status === 200) {
        setStats(result.data);
      } else {
        toast.error(
          result.response?.data?.message ||
          "Unable to load dashboard"
        );
      }
    } catch (error) {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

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

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Spinner size="xl" />
      </div>
    );
  }

  return (
    <div className="space-y-7">

      <div>
        <h1 className="text-2xl font-bold text-[#173D34]">
          Admin Dashboard
        </h1>

        <p className="text-gray-500 mt-1">
          Monitor and manage SafeRoute activities.
        </p>
      </div>

      {stats && (
        <>
          <Statcard stats={stats} />

          <Statistics monthlyReports={stats.monthlyReports} />

          <Card className="shadow-sm border border-gray-100 p-3">

            <div className="flex flex-wrap justify-between items-center gap-3 mb-4">

              <div>
                <h2 className="font-bold text-lg text-[#173D34]">
                  Recent Hazard Reports
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  Review and manage submitted hazard reports.
                </p>
              </div>

              <Link
                to="/reports"
                className="text-sm font-semibold text-[#26745B] hover:underline"
              >
                View All Reports
              </Link>

            </div>

            <div className="overflow-x-auto">

              <table className="w-full text-sm text-left text-gray-600">

                <thead className="text-xs uppercase bg-gray-50 text-gray-700">

                  <tr>
                    <th className="px-6 py-4">Report ID</th>
                    <th className="px-6 py-4">Hazard</th>
                    <th className="px-6 py-4">Reported By</th>
                    <th className="px-6 py-4">Location</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Action</th>
                  </tr>

                </thead>

                <tbody className="divide-y divide-gray-200">

                  {stats.recentReports?.length > 0 ? (

                    stats.recentReports.map((report) => (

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
                          {report.reporterName}
                        </td>

                        <td className="px-6 py-4">
                          {report.location}
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusStyle(report.status)}`}
                          >
                            {report.status}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <button
                            onClick={() =>
                              navigate("/hazard-details", {
                                state: { id: report._id }
                              })
                            }
                            className="inline-flex items-center gap-1 text-[#26745B] font-semibold hover:underline"
                          >
                            <HiEye className="text-lg" />
                            View
                          </button>
                        </td>

                      </tr>

                    ))

                  ) : (

                    <tr>
                      <td
                        colSpan="6"
                        className="text-center py-8 text-gray-500"
                      >
                        No hazard reports available.
                      </td>
                    </tr>

                  )}

                </tbody>

              </table>

            </div>

          </Card>
        </>
      )}

    </div>
  );
}

export default AdminDashboard;
