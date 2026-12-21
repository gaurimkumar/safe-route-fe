
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  HiArrowLeft,
  HiLocationMarker,
  HiCalendar,
  HiUser,
  HiMail,
  HiCheckCircle,
  HiClipboardList,
  HiUpload,
  HiXCircle
} from "react-icons/hi";
import { Card, Spinner } from "flowbite-react";
import { toast } from "react-toastify";

import {
  getAssignedReport,
  acceptAssignedReport,
  rejectAssignedReport,
  updateRepairProgress,
  uploadCompletionEvidence
} from "../services/allApi";

import { BaseURL } from "../services/BASEURL";

function AuthorityReportDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  const [rejectRemarks, setRejectRemarks] = useState("");
  const [repairStatus, setRepairStatus] = useState("In Progress");
  const [repairRemarks, setRepairRemarks] = useState("");

  const [completionImage, setCompletionImage] = useState(null);
  const [completionRemarks, setCompletionRemarks] = useState("");

  // Get report details
  const fetchReport = async () => {
    setLoading(true);

    try {
      const result = await getAssignedReport(id);

      if (result.status === 200) {
        setReport(result.data);
        setRepairStatus(
          result.data.authority?.repairStatus === "Not Started"
            ? "In Progress"
            : result.data.authority?.repairStatus || "In Progress"
        );
        setRepairRemarks(result.data.authority?.repairRemarks || "");
      } else {
        toast.error("Could not load report details.");
        navigate("/authority");
      }
    } catch (error) {
      console.log(error);
      toast.error(
        error.response?.data?.message || "Could not load report."
      );
      navigate("/authority");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [id]);

  // Accept report
  const handleAcceptReport = async () => {
    setProcessing(true);

    try {
      const result = await acceptAssignedReport(id);

      if (result.status === 200) {
        setReport(result.data.report);
        toast.success("Report accepted successfully!");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Could not accept report."
      );
    } finally {
      setProcessing(false);
    }
  };

  // Reject report
  const handleRejectReport = async () => {
    if (!rejectRemarks.trim()) {
      toast.error("Please enter a reason for rejection.");
      return;
    }

    setProcessing(true);

    try {
      const result = await rejectAssignedReport(id, {
        remarks: rejectRemarks
      });

      if (result.status === 200) {
        setReport(result.data.report);
        toast.success("Report rejected successfully!");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Could not reject report."
      );
    } finally {
      setProcessing(false);
    }
  };

  // Update repair progress
  const handleUpdateRepair = async () => {
    if (!repairRemarks.trim()) {
      toast.error("Please enter repair remarks.");
      return;
    }

    if (
      repairStatus === "Resolved" &&
      !report.authority?.completionEvidence?.length
    ) {
      toast.error("Upload completion proof before resolving the report.");
      return;
    }

    setProcessing(true);

    try {
      const result = await updateRepairProgress(id, {
        repairStatus,
        remarks: repairRemarks
      });

      if (result.status === 200) {
        setReport(result.data.report);
        toast.success("Repair progress updated successfully!");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Could not update repair progress."
      );
    } finally {
      setProcessing(false);
    }
  };

  // Upload completion photo
  const handleUploadEvidence = async () => {
    if (!completionImage) {
      toast.error("Please select a completion photo.");
      return;
    }

    const formData = new FormData();
    formData.append("image", completionImage);
    formData.append("remarks", completionRemarks);

    setProcessing(true);

    try {
      const result = await uploadCompletionEvidence(id, formData);

      if (result.status === 201) {
        setReport(result.data.report);
        setCompletionImage(null);
        setCompletionRemarks("");
        toast.success("Completion photo uploaded successfully!");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Could not upload completion photo."
      );
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[300px]">
        <Spinner color="success" size="xl" />
      </div>
    );
  }

  if (!report) return null;

  const authority = report.authority || {};
  const responseStatus = authority.responseStatus || "Awaiting Response";
  const currentRepairStatus = authority.repairStatus || "Not Started";
  const completionEvidence = authority.completionEvidence || [];

  const getImageUrl = (image) => {
    if (!image) return "";

    if (image.startsWith("http")) return image;

    return `${BaseURL}${image.startsWith("/") ? image : `/uploads/${image}`}`;
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate("/authority")}
          className="p-2 rounded-lg text-[#26745B] hover:bg-green-50"
        >
          <HiArrowLeft className="text-2xl" />
        </button>

        <div>
          <h1 className="text-2xl font-bold text-[#173D34]">
            Authority Report Details
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Review and manage the assigned road hazard report.
          </p>
        </div>
      </div>

      {/* Report Information */}
      <Card className="shadow-sm border border-gray-100">
        <div className="flex flex-col sm:flex-row sm:justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#173D34]">
              {report.title}
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Report ID: {report.reportId}
            </p>
          </div>

          <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-xs font-semibold h-fit">
            {currentRepairStatus}
          </span>
        </div>

        {report.image && (
          <img
            src={getImageUrl(report.image)}
            alt={report.title}
            className="w-full max-h-80 object-cover rounded-xl mt-4"
          />
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-5">
          <div>
            <p className="text-sm text-gray-500">Hazard Category</p>
            <p className="font-semibold text-gray-800">
              {report.category}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500 flex items-center gap-2">
              <HiUser /> Reported By
            </p>
            <p className="font-semibold text-gray-800">
              {report.reporterName}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500 flex items-center gap-2">
              <HiLocationMarker /> Location
            </p>
            <p className="font-semibold text-gray-800">
              {report.location}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500 flex items-center gap-2">
              <HiCalendar /> Reported Date
            </p>
            <p className="font-semibold text-gray-800">
              {new Date(report.createdAt).toLocaleDateString()}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500 flex items-center gap-2">
              <HiMail /> Reporter Email
            </p>
            <p className="font-semibold text-gray-800">
              {report.reporterEmail}
            </p>
          </div>
        </div>

        <div className="border-t pt-4 mt-4">
          <h3 className="font-semibold text-gray-800 mb-2">
            Description
          </h3>
          <p className="text-sm text-gray-600 leading-6">
            {report.description || "No description provided."}
          </p>
        </div>
      </Card>

      {/* Assignment Information */}
      <Card className="shadow-sm border border-gray-100">
        <h2 className="text-lg font-bold text-[#173D34]">
          Assignment Information
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-3">
          <div>
            <p className="text-sm text-gray-500">Responsible Department</p>
            <p className="font-semibold text-gray-800">
              {authority.department || "Not specified"}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Forwarding Method</p>
            <p className="font-semibold text-gray-800">
              {authority.method || "Not specified"}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Admin Remarks</p>
            <p className="font-semibold text-gray-800">
              {authority.remarks || "No remarks provided."}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Authority Response</p>
            <p className="font-semibold text-gray-800">
              {responseStatus}
            </p>
          </div>
        </div>
      </Card>

      {/* Repair Management */}
      <Card className="shadow-sm border border-gray-100">
        <div className="flex items-center gap-3">
          <div className="bg-green-100 p-3 rounded-lg">
            <HiClipboardList className="text-2xl text-[#26745B]" />
          </div>

          <div>
            <h2 className="text-lg font-bold text-[#173D34]">
              Repair Management
            </h2>
            <p className="text-sm text-gray-500">
              Manage the assigned road repair.
            </p>
          </div>
        </div>

        {responseStatus === "Awaiting Response" && (
          <div className="bg-blue-50 p-4 rounded-lg mt-4 space-y-4">
            <p className="text-sm text-blue-800">
              Review the report before accepting or rejecting the assignment.
            </p>

            <button
              onClick={handleAcceptReport}
              disabled={processing}
              className="flex items-center gap-2 bg-[#26745B] hover:bg-[#173D34] text-white px-6 py-2.5 rounded-lg font-medium disabled:opacity-60"
            >
              {processing ? <Spinner size="sm" light /> : <HiCheckCircle />}
              Accept Report
            </button>

            <div className="border-t border-blue-200 pt-4">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Reason for rejection
              </label>

              <textarea
                value={rejectRemarks}
                onChange={(e) => setRejectRemarks(e.target.value)}
                rows="3"
                placeholder="Explain why this report cannot be accepted..."
                className="w-full border border-gray-300 rounded-lg p-3 text-sm"
              />

              <button
                onClick={handleRejectReport}
                disabled={processing}
                className="mt-3 flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 rounded-lg disabled:opacity-60"
              >
                <HiXCircle />
                Reject Report
              </button>
            </div>
          </div>
        )}

        {responseStatus === "Rejected" && (
          <div className="bg-red-50 p-4 rounded-lg mt-4">
            <p className="font-semibold text-red-700">
              Report Rejected
            </p>
            <p className="text-sm text-red-700 mt-2">
              {authority.repairRemarks || "No rejection remarks."}
            </p>
          </div>
        )}

        {responseStatus === "Acknowledged" && (
          <div className="space-y-5 mt-4">

            <div className="bg-green-50 p-4 rounded-lg">
              <p className="font-semibold text-green-700">
                <HiCheckCircle className="inline mr-2" />
                Report Accepted
              </p>
              <p className="text-sm text-green-700 mt-2">
                You can now update the repair progress.
              </p>
            </div>

            {currentRepairStatus !== "Resolved" && (
              <>
                {/* Update Repair */}
                <div className="border rounded-lg p-4 space-y-4">
                  <h3 className="font-semibold text-[#173D34]">
                    Update Repair Progress
                  </h3>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Repair Status
                    </label>

                    <select
                      value={repairStatus}
                      onChange={(e) => setRepairStatus(e.target.value)}
                      className="w-full border border-gray-300 rounded-lg p-3"
                    >
                      <option value="In Progress">In Progress</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Repair Remarks
                    </label>

                    <textarea
                      value={repairRemarks}
                      onChange={(e) => setRepairRemarks(e.target.value)}
                      rows="3"
                      placeholder="Enter repair progress details..."
                      className="w-full border border-gray-300 rounded-lg p-3"
                    />
                  </div>

                  {repairStatus === "Resolved" && completionEvidence.length === 0 && (
                    <p className="text-sm text-red-600">
                      Upload a completion photo before resolving this report.
                    </p>
                  )}

                  <button
                    onClick={handleUpdateRepair}
                    disabled={processing}
                    className="bg-[#26745B] hover:bg-[#173D34] text-white px-6 py-2.5 rounded-lg disabled:opacity-60"
                  >
                    {processing ? "Updating..." : "Update Repair Status"}
                  </button>
                </div>

                {/* Completion Evidence */}
                <div className="border rounded-lg p-4 space-y-4">
                  <h3 className="font-semibold text-[#173D34]">
                    Upload Completion Photo
                  </h3>

                  <p className="text-sm text-gray-500">
                    Upload a photo showing the completed repair work.
                  </p>

                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      setCompletionImage(e.target.files?.[0] || null)
                    }
                    className="w-full text-sm"
                  />

                  <textarea
                    value={completionRemarks}
                    onChange={(e) => setCompletionRemarks(e.target.value)}
                    rows="2"
                    placeholder="Add completion remarks..."
                    className="w-full border border-gray-300 rounded-lg p-3"
                  />

                  <button
                    onClick={handleUploadEvidence}
                    disabled={processing || !completionImage}
                    className="flex items-center gap-2 bg-[#26745B] hover:bg-[#173D34] text-white px-5 py-2.5 rounded-lg disabled:opacity-60"
                  >
                    <HiUpload />
                    {processing ? "Uploading..." : "Upload Completion Photo"}
                  </button>
                </div>
              </>
            )}

            {/* Uploaded Evidence */}
            {completionEvidence.length > 0 && (
              <div className="border rounded-lg p-4">
                <h3 className="font-semibold text-[#173D34] mb-4">
                  Completion Evidence
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {completionEvidence.map((item, index) => (
                    <div key={item._id || index} className="border rounded-lg p-3">
                      <img
                        src={getImageUrl(item.image)}
                        alt="Repair completion proof"
                        className="w-full h-48 object-cover rounded-lg"
                      />

                      <p className="text-sm text-gray-600 mt-2">
                        {item.remarks || "No remarks provided."}
                      </p>

                      <p className="text-xs text-gray-400 mt-1">
                        Uploaded by: {item.userMail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {currentRepairStatus === "Resolved" && (
              <div className="bg-green-50 p-4 rounded-lg">
                <p className="font-semibold text-green-700">
                  <HiCheckCircle className="inline mr-2" />
                  Repair Completed Successfully
                </p>
                <p className="text-sm text-green-700 mt-2">
                  This report has been marked as resolved.
                </p>
                {authority.resolvedAt && (
                  <p className="text-sm text-green-700 mt-1">
                    Resolved on: {new Date(authority.resolvedAt).toLocaleDateString()}
                  </p>
                )}
              </div>
            )}

          </div>
        )}
      </Card>

    </div>
  );
}

export default AuthorityReportDetails;
