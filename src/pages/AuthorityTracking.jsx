
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  HiLocationMarker,
  HiOfficeBuilding,
  HiClipboardCheck,
  HiRefresh,
  HiSave,
  HiUser,
  HiCheckCircle,
  HiPhotograph,
  HiDocumentText
} from "react-icons/hi";

import {
  getAllHazards,
  updateAuthorityTracking
} from "../services/allApi";

import { BaseURL } from "../services/BASEURL";

const AuthorityTracking = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [formData, setFormData] = useState({});

  const fetchReports = async () => {
    setLoading(true);

    try {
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
            referenceNumber:
              report.authority.referenceNumber || ""
          };
        });

        setFormData(initialData);
      } else {
        toast.error("Could not load forwarded reports");
      }
    } catch (error) {
      toast.error("Something went wrong while loading reports");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleChange = (id, value) => {
    setFormData((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        referenceNumber: value
      }
    }));
  };

  const handleUpdate = async (id) => {
    setProcessingId(id);

    try {
      const result = await updateAuthorityTracking(id, {
        referenceNumber: formData[id]?.referenceNumber || ""
      });

      if (result.status === 200) {
        toast.success("Authority reference number updated!");

        setReports((prev) =>
          prev.map((report) =>
            report._id === id ? result.data.hazard : report
          )
        );
      } else {
        toast.error(
          result.response?.data?.message ||
          "Failed to update tracking"
        );
      }
    } catch (error) {
      toast.error("Could not update authority tracking");
    } finally {
      setProcessingId(null);
    }
  };

  const getImageUrl = (image) => {
    if (!image) return "";

    if (image.startsWith("http")) {
      return image;
    }

    return `${BaseURL}${image.startsWith("/") ? "" : "/"}${image}`;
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

      {/* Heading */}
      <div className="flex justify-between items-center gap-3 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold text-[#173D34]">
            Authority Tracking
          </h1>

          <p className="text-gray-500 mt-2">
            Monitor authority responses and road repair progress.
          </p>
        </div>

        <button
          onClick={fetchReports}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#26745B] text-white hover:bg-[#173D34]"
        >
          <HiRefresh />
          Refresh
        </button>
      </div>

      {/* Count */}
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

          {reports.map((report) => {
            const authority = report.authority || {};
            const evidence = authority.completionEvidence || [];

            return (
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
                    {authority.forwardingStatus}
                  </span>
                </div>

                <div className="space-y-2 text-sm text-gray-600">

                  <p className="flex gap-2 items-center">
                    <HiLocationMarker className="text-[#26745B]" />
                    {report.location}
                  </p>

                  <p className="flex gap-2 items-center">
                    <HiOfficeBuilding className="text-[#26745B]" />
                    {authority.department || "Not specified"}
                  </p>

                  <p>
                    Forwarding Method: {authority.method || "Not specified"}
                  </p>

                </div>

                <div className="border-t pt-4 space-y-4">

                  {/* Assigned Authority */}
                  <div className="bg-green-50 rounded-xl p-4">
                    <h3 className="font-semibold text-[#173D34] flex items-center gap-2 mb-2">
                      <HiUser />
                      Assigned Authority
                    </h3>

                    <p className="text-sm text-gray-600 break-all">
                      {authority.assignedAuthorityEmail ||
                        "No SafeRoute Authority assigned"}
                    </p>
                  </div>

                  {/* Reference Number */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Authority Reference Number
                    </label>

                    <input
                      type="text"
                      value={
                        formData[report._id]?.referenceNumber || ""
                      }
                      onChange={(e) =>
                        handleChange(report._id, e.target.value)
                      }
                      placeholder="Enter reference number"
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-[#26745B] focus:ring-2 focus:ring-green-100"
                    />

                    <button
                      type="button"
                      onClick={() => handleUpdate(report._id)}
                      disabled={processingId !== null}
                      className="mt-3 w-full flex justify-center items-center gap-2 bg-[#26745B] hover:bg-[#173D34] text-white py-3 rounded-xl font-semibold transition disabled:opacity-60"
                    >
                      {processingId === report._id ? (
                        <HiRefresh className="animate-spin" />
                      ) : (
                        <HiSave />
                      )}

                      {processingId === report._id
                        ? "Updating..."
                        : "Update Reference Number"}
                    </button>
                  </div>

                  {/* Authority Response */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

                    <div className="bg-gray-50 rounded-xl p-4">
                      <p className="text-xs text-gray-500 mb-2">
                        Authority Response
                      </p>

                      <p className="font-semibold text-[#173D34]">
                        {authority.responseStatus || "Awaiting Response"}
                      </p>
                    </div>

                    <div className="bg-gray-50 rounded-xl p-4">
                      <p className="text-xs text-gray-500 mb-2">
                        Repair Progress
                      </p>

                      <p className="font-semibold text-[#26745B]">
                        {authority.repairStatus || "Not Started"}
                      </p>
                    </div>

                  </div>

                  {/* Authority Remarks */}
                  <div className="bg-gray-50 rounded-xl p-4">
                    <h3 className="font-semibold text-gray-700 flex items-center gap-2 mb-2">
                      <HiDocumentText className="text-[#26745B]" />
                      Authority Remarks
                    </h3>

                    <p className="text-sm text-gray-600 whitespace-pre-wrap">
                      {authority.repairRemarks ||
                        "No remarks submitted by the Authority yet."}
                    </p>
                  </div>

                  {/* Completion Evidence */}
                  <div className="border-t pt-4">

                    <h3 className="font-semibold text-[#173D34] flex items-center gap-2 mb-3">
                      <HiPhotograph className="text-[#26745B] text-xl" />
                      Completion Evidence
                    </h3>

                    {evidence.length === 0 ? (
                      <p className="text-sm text-gray-500 bg-gray-50 rounded-xl p-4">
                        No completion evidence uploaded yet.
                      </p>
                    ) : (

                      <div className="space-y-4">

                        {evidence.map((item, index) => (
                          <div
                            key={item._id || index}
                            className="border rounded-xl p-3 space-y-3"
                          >

                            <img
                              src={getImageUrl(item.image)}
                              alt="Road repair completion evidence"
                              className="w-full h-52 object-cover rounded-lg"
                            />

                            <div>
                              <p className="text-sm font-semibold text-gray-700">
                                Uploaded by
                              </p>

                              <p className="text-sm text-gray-500 break-all">
                                {item.userMail}
                              </p>
                            </div>

                            <div>
                              <p className="text-sm font-semibold text-gray-700">
                                Remarks
                              </p>

                              <p className="text-sm text-gray-600">
                                {item.remarks ||
                                  "No evidence remarks provided."}
                              </p>
                            </div>

                          </div>
                        ))}

                      </div>
                    )}

                  </div>

                  {/* Resolved Indicator */}
                  {authority.repairStatus === "Resolved" && (
                    <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3">
                      <HiCheckCircle className="text-green-600 text-2xl" />

                      <div>
                        <p className="font-semibold text-green-800">
                          Repair Completed
                        </p>

                        <p className="text-xs text-green-700">
                          The Authority has marked this report as resolved.
                        </p>
                      </div>
                    </div>
                  )}

                </div>
              </div>
            );
          })}

        </div>
      )}

    </div>
  );
};

export default AuthorityTracking;
