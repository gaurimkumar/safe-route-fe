
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  HiLocationMarker,
  HiOfficeBuilding,
  HiClipboardCheck,
  HiRefresh,
  HiSave
} from "react-icons/hi";
import { getAllHazards, updateAuthorityTracking } from "../services/allApi";


const AuthorityTracking = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  const [formData, setFormData] = useState({});

  const fetchReports = async () => {
    const result = await getAllHazards();

    if (result.status === 200) {
      const forwarded = result.data.filter(
        (report) =>
          report.authority &&
          report.authority.forwardingStatus !== "Not Forwarded"
      );

      setReports(forwarded);

      const initialData = {};

      forwarded.forEach((report) => {
        initialData[report._id] = {
          referenceNumber: report.authority.referenceNumber || "",
          responseStatus:
            report.authority.responseStatus || "Awaiting Response",
          repairStatus:
            report.authority.repairStatus || "Not Started"
        };
      });

      setFormData(initialData);
    } else {
      toast.error("Could not load forwarded reports");
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleChange = (id, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        [field]: value
      }
    }));
  };

  const handleUpdate = async (id) => {
    setProcessingId(id);

    const result = await updateAuthorityTracking(
      id,
      formData[id]
    );

    if (result.status === 200) {
      toast.success("Authority tracking updated!");

      setReports((prev) =>
        prev.map((report) =>
          report._id === id ? result.data.hazard : report
        )
      );
    } else {
      toast.error(
        result.response?.data?.message ||
        "Failed to update authority tracking"
      );
    }

    setProcessingId(null);
  };

  if (loading) {
    return (
      <div className="text-center py-20 text-[#26745B]">
        Loading authority reports...
      </div>
    );
  }

  return (
    <div className="space-y-6">

      <div>
        <h1 className="text-3xl font-bold text-[#173D34]">
          Authority Tracking
        </h1>
        <p className="text-gray-500 mt-2">
          Monitor authority responses and road repair progress.
        </p>
      </div>

      <div className="bg-white p-5 rounded-2xl border shadow-sm flex items-center gap-4">
        <div className="w-14 h-14 rounded-xl bg-green-50 text-[#26745B] flex items-center justify-center text-2xl">
          <HiOfficeBuilding />
        </div>

        <div>
          <p className="text-sm text-gray-500">
            Forwarded Reports
          </p>
          <h2 className="text-2xl font-bold text-[#173D34]">
            {reports.length}
          </h2>
        </div>
      </div>

      {reports.length === 0 ? (
        <div className="bg-white rounded-2xl border p-10 text-center">
          <HiClipboardCheck className="text-5xl text-green-500 mx-auto mb-3" />
          <h3 className="font-bold text-gray-700">
            No forwarded reports available
          </h3>
          <p className="text-sm text-gray-500 mt-2">
            Forward a report first to start tracking its progress.
          </p>
        </div>
      ) : (

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

          {reports.map((report) => (
            <div
              key={report._id}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-5"
            >

              {/* Report Details */}
              <div className="flex justify-between gap-3">
                <div>
                  <p className="text-xs text-gray-400">
                    {report.reportId}
                  </p>

                  <h2 className="text-lg font-bold text-[#173D34] mt-1">
                    {report.title}
                  </h2>
                </div>

                <span className="h-fit px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-semibold">
                  Forwarded
                </span>
              </div>

              <div className="space-y-2 text-sm text-gray-600">
                <p className="flex gap-2 items-center">
                  <HiLocationMarker className="text-[#26745B]" />
                  {report.location}
                </p>

                <p className="flex gap-2 items-center">
                  <HiOfficeBuilding className="text-[#26745B]" />
                  {report.authority.department}
                </p>

                <p>
                  Forwarding Method: {report.authority.method}
                </p>
              </div>

              <div className="border-t pt-4 space-y-4">

                {/* Reference Number */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Authority Reference Number
                  </label>

                  <input
                    type="text"
                    value={formData[report._id]?.referenceNumber || ""}
                    onChange={(e) =>
                      handleChange(
                        report._id,
                        "referenceNumber",
                        e.target.value
                      )
                    }
                    placeholder="Enter reference number"
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-[#26745B] focus:ring-2 focus:ring-green-100"
                  />
                </div>

                {/* Response Status */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Authority Response
                  </label>

                  <select
                    value={formData[report._id]?.responseStatus || "Awaiting Response"}
                    onChange={(e) =>
                      handleChange(
                        report._id,
                        "responseStatus",
                        e.target.value
                      )
                    }
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-[#26745B] focus:ring-2 focus:ring-green-100"
                  >
                    <option value="Awaiting Response">
                      Awaiting Response
                    </option>
                    <option value="Acknowledged">
                      Acknowledged
                    </option>
                    <option value="Rejected">
                      Rejected
                    </option>
                  </select>
                </div>

                {/* Repair Status */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Repair Progress
                  </label>

                  <select
                    value={formData[report._id]?.repairStatus || "Not Started"}
                    onChange={(e) =>
                      handleChange(
                        report._id,
                        "repairStatus",
                        e.target.value
                      )
                    }
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-[#26745B] focus:ring-2 focus:ring-green-100"
                  >
                    <option value="Not Started">Not Started</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>

                {/* Update Button */}
                <button
                  type="button"
                  onClick={() => handleUpdate(report._id)}
                  disabled={processingId !== null}
                  className="w-full flex justify-center items-center gap-2 bg-[#26745B] hover:bg-[#173D34] text-white py-3 rounded-xl font-semibold transition disabled:opacity-60"
                >
                  {processingId === report._id ? (
                    <HiRefresh className="animate-spin" />
                  ) : (
                    <HiSave />
                  )}
                  {processingId === report._id
                    ? "Updating..."
                    : "Update Tracking"}
                </button>

              </div>
            </div>
          ))}

        </div>
      )}

    </div>
  );
};

export default AuthorityTracking;
