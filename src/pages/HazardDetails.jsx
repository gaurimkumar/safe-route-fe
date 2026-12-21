import { useEffect, useState } from "react";
import { Card, Button, Spinner, Textarea } from "flowbite-react";
import {
  HiPencil,
  HiThumbUp,
  HiFlag,
  HiCamera,
  HiUpload,
} from "react-icons/hi";
import { Link, useLocation } from "react-router-dom";
import { toast } from "react-toastify";

import EditHazardForm from "../components/EditHazardForm";
import { BaseURL } from "../services/BASEURL";
import {
  getSingleHazard,
  verifyHazard,
  uploadEvidence,
} from "../services/allApi";


function HazardDetails() {
  const location = useLocation();
  const reportId = location.state?.id;

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);

  // Verification states
  const [verifying, setVerifying] = useState(false);

  // Evidence states
  const [evidenceImage, setEvidenceImage] = useState(null);
  const [remarks, setRemarks] = useState("");
  const [uploading, setUploading] = useState(false);

  const loggedInUser = JSON.parse(localStorage.getItem("user") || "{}");

  // Fetch individual hazard
  const fetchReport = async () => {
    try {
      const result = await getSingleHazard(reportId);

      if (result.status === 200) {
        setReport(result.data);
      } else {
        toast.error(result.response?.data?.message || "Unable to fetch report");
      }
    } catch (error) {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (reportId) {
      fetchReport();
    } else {
      setLoading(false);
    }
  }, [reportId]);

  // Community verification
  const handleVerification = async (decision) => {
    if (report.reporterEmail === loggedInUser.email) {
      toast.error("You cannot verify your own report");
      return;
    }

    try {
      setVerifying(true);

      const result = await verifyHazard(report._id, {
        decision,
      });

      if (result.status === 200) {
        toast.success(result.data.message || "Verification submitted");
        await fetchReport();
      } else {
        toast.error(result.response?.data?.message || "Verification failed");
      }
    } catch (error) {
      toast.error("Something went wrong");
    } finally {
      setVerifying(false);
    }
  };

  // Upload community evidence
  const handleEvidenceUpload = async (e) => {
    e.preventDefault();

    if (!evidenceImage) {
      toast.error("Please select an evidence image");
      return;
    }

    try {
      setUploading(true);

      const formData = new FormData();
      formData.append("image", evidenceImage);
      formData.append("remarks", remarks);

      const result = await uploadEvidence(report._id, formData);

      if (result.status === 200 || result.status === 201) {
        toast.success(result.data.message || "Evidence uploaded successfully");

        setEvidenceImage(null);
        setRemarks("");

        await fetchReport();
      } else {
        toast.error(result.response?.data?.message || "Evidence upload failed");
      }
    } catch (error) {
      toast.error("Something went wrong");
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner size="xl" color="success" />
      </div>
    );
  }

  if (!report) {
    return (
      <Card>
        <p className="text-gray-500">
          Report not found. Please open a report from the reports list.
        </p>
      </Card>
    );
  }

  const canEdit =
    report.status === "Pending" &&
    (report.reporterEmail === loggedInUser.email ||
      loggedInUser.userType === "admin");

  const isReporter = report.reporterEmail === loggedInUser.email;

  return (
    <div className="space-y-5">
      {/* Heading */}
      <div className="flex justify-between items-center flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#173D34]">Hazard Details</h1>
          <p className="text-gray-500 mt-1">
            View road hazard details and information.
          </p>
        </div>

        {canEdit && (
          <Button
            className="bg-[#26745B] hover:bg-[#173D34]"
            onClick={() => setEditing(!editing)}
          >
            <HiPencil className="mr-2" />
            {editing ? "Close Edit" : "Edit Report"}
          </Button>
        )}
      </div>

      {/* Edit Form */}
      {editing ? (
        <Card>
          <h2 className="text-lg font-bold text-[#173D34]">
            Edit Hazard Report
          </h2>

          <EditHazardForm
            report={report}
            onClose={() => setEditing(false)}
            onUpdated={(updatedReport) => {
              setReport(updatedReport);
              setEditing(false);
            }}
          />
        </Card>
      ) : (
        <Card className="shadow-sm p-5 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold text-[#173D34]">{report.title}</h2>

            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-orange-100 text-orange-700">
              {report.status}
            </span>
          </div>

          {report.image && (
            <img
              src={`${BaseURL}${report.image}`}
              alt={report.title}
              className="w-full max-h-96 object-cover rounded-xl"
            />
          )}

          <p>
            <strong>Report ID:</strong> {report.reportId}
          </p>
          <p>
            <strong>Category:</strong> {report.category}
          </p>
          <p>
            <strong>Location:</strong> {report.location}
          </p>
          <p>
            <strong>Reported By:</strong> {report.reporterName}
          </p>

          <p>
            <strong>Reported On:</strong>{" "}
            {new Date(report.createdAt).toLocaleDateString("en-IN")}
          </p>

          <p>
            <strong>Description:</strong> {report.description}
          </p>

          <p className="text-sm text-gray-500">
            Latitude: {report.latitude} | Longitude: {report.longitude}
          </p>
        </Card>
      )}

      {/* Community Verification */}
      <Card className="shadow-sm">
        <h2 className="text-xl font-bold text-[#173D34]">
          <HiThumbUp className="inline mr-2" />
          Community Verification
        </h2>

        <p className="text-gray-500 text-sm">
          Help the community verify whether this road hazard is genuine.
        </p>

        <div className="grid grid-cols-2 gap-4 my-3">
          <div className="bg-green-50 rounded-xl p-4 text-center">
            <h3 className="text-2xl font-bold text-green-700">
              {report.confirmedCount || 0}
            </h3>
            <p className="text-sm text-green-700">Confirmed</p>
          </div>

          <div className="bg-red-50 rounded-xl p-4 text-center">
            <h3 className="text-2xl font-bold text-red-700">
              {report.incorrectCount || 0}
            </h3>
            <p className="text-sm text-red-700">Incorrect</p>
          </div>
        </div>

        {isReporter ? (
          <p className="text-sm text-gray-500">
            You cannot verify your own hazard report.
          </p>
        ) : (
          <div className="flex flex-wrap gap-3">
            <Button
              color="success"
              disabled={verifying}
              onClick={() => handleVerification("confirmed")}
            >
              <HiThumbUp className="mr-2" />
              Confirm Hazard
            </Button>

            <Button
              color="failure"
              disabled={verifying}
              onClick={() => handleVerification("incorrect")}
            >
              <HiFlag className="mr-2" />
              Report as Incorrect
            </Button>
          </div>
        )}
      </Card>

      {/* Upload Community Evidence */}
      <Card className="shadow-sm">
        <h2 className="text-xl font-bold text-[#173D34]">
          <HiCamera className="inline mr-2" />
          Upload Community Evidence
        </h2>

        <p className="text-sm text-gray-500">
          Upload additional photographs or information related to this hazard.
        </p>

        {isReporter ? (
          <p className="text-sm text-gray-500">
            The original reporter cannot upload community evidence.
          </p>
        ) : (
          <form onSubmit={handleEvidenceUpload} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Select Evidence Image
              </label>

              <input
                type="file"
                accept="image/*"
                onChange={(e) => setEvidenceImage(e.target.files[0] || null)}
                className="block w-full text-sm border border-gray-300 rounded-lg p-2"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Remarks</label>

              <Textarea
                rows={3}
                placeholder="Enter additional information..."
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
              />
            </div>

            <Button
              type="submit"
              disabled={uploading}
              className="bg-[#26745B] hover:bg-[#173D34]"
            >
              <HiUpload className="mr-2" />
              {uploading ? "Uploading..." : "Submit Evidence"}
            </Button>
          </form>
        )}
      </Card>

      {/* Community Evidence Display */}
      <Card className="shadow-md border border-gray-200">
        <div className="flex items-center gap-2 mb-4">
          <HiCamera className="text-2xl text-[#26745B]" />
          <h2 className="text-xl font-bold text-[#173D34]">
            Community Evidence
          </h2>
        </div>

        <p className="text-sm text-gray-500 mb-4">
          Photos and remarks submitted by community members to support this
          hazard report.
        </p>

        {report.evidence && report.evidence.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {report.evidence.map((item) => (
              <div
                key={item._id}
                className="border border-gray-200 rounded-xl overflow-hidden bg-gray-50"
              >
                <img
                  src={`${BaseURL}${item.image}`}
                  alt="Community evidence"
                  className="w-full h-52 object-cover"
                />

                <div className="p-4 space-y-2">
                  <p className="text-sm font-semibold text-[#173D34]">
                    Uploaded by
                  </p>

                  <p className="text-sm text-gray-600 break-all">
                    {item.userMail}
                  </p>

                  <div>
                    <p className="text-sm font-semibold text-[#173D34]">
                      Remarks
                    </p>

                    <p className="text-sm text-gray-600">
                      {item.remarks || "No remarks provided."}
                    </p>
                  </div>

                  <p className="text-xs text-gray-400 pt-2 border-t">
                    Uploaded on:{" "}
                    {item.createdAt
                      ? new Date(item.createdAt).toLocaleString()
                      : "Date unavailable"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 bg-gray-50 rounded-lg">
            <HiCamera className="text-4xl text-gray-300 mx-auto mb-2" />

            <p className="text-gray-500 font-medium">
              No community evidence uploaded yet.
            </p>

            <p className="text-sm text-gray-400">
              Community members can upload supporting photos.
            </p>
          </div>
        )}
      </Card>

      {/* Back */}
      <Link
        to="/hazard-map"
        className="inline-block text-[#26745B] font-semibold hover:underline"
      >
        ← Back to Hazard Map
      </Link>
    </div>
  );
}

export default HazardDetails;
