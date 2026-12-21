
import { useEffect, useState } from "react";
import {
  HiPaperAirplane,
  HiLocationMarker,
  HiOfficeBuilding,
  HiCheckCircle,
  HiMail,
  HiPhone,
  HiDocumentText,
  HiUser
} from "react-icons/hi";
import { toast } from "react-toastify";

import {
  forwardHazard,
  getAllHazards,
  getAllAuthorities
} from "../services/allApi";

const ForwardReports = () => {
  const [reports, setReports] = useState([]);
  const [authorities, setAuthorities] = useState([]);

  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  const [formData, setFormData] = useState({
    department: "",
    method: "Manual Submission",
    email: "",
    phone: "",
    remarks: "",
    assignedAuthorityId: ""
  });

  const [selectedId, setSelectedId] = useState("");

  // Fetch approved reports and Authority accounts
  const fetchData = async () => {
    setLoading(true);

    try {
      const [reportResult, authorityResult] = await Promise.all([
        getAllHazards(),
        getAllAuthorities()
      ]);

      if (reportResult.status === 200) {
        setReports(reportResult.data);
      } else {
        toast.error("Failed to load reports");
      }

      if (authorityResult.status === 200) {
        setAuthorities(authorityResult.data);
      } else {
        toast.error("Failed to load Authority accounts");
      }

    } catch (error) {
      toast.error("Could not load forwarding details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const approvedReports = reports.filter(
    (report) =>
      report.status === "Approved" &&
      (!report.authority ||
        report.authority.forwardingStatus === "Not Forwarded")
  );

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  // Forward selected report
  const handleForward = async (e) => {
    e.preventDefault();

    if (!selectedId) {
      toast.error("Please select a report");
      return;
    }

    if (!formData.department.trim()) {
      toast.error("Please enter department name");
      return;
    }

    if (!formData.assignedAuthorityId) {
      toast.error("Please select an Authority account");
      return;
    }

    if (formData.method === "Email" && !formData.email.trim()) {
      toast.error("Please enter authority email");
      return;
    }

    setProcessingId(selectedId);

    try {
      const result = await forwardHazard(selectedId, formData);

      if (result.status === 200) {
        toast.success("Report forwarded and assigned successfully!");

        setReports((prev) =>
          prev.map((report) =>
            report._id === selectedId ? result.data.hazard : report
          )
        );

        setSelectedId("");

        setFormData({
          department: "",
          method: "Manual Submission",
          email: "",
          phone: "",
          remarks: "",
          assignedAuthorityId: ""
        });

      } else {
        toast.error(
          result.response?.data?.message ||
          "Failed to forward report"
        );
      }

    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Something went wrong while forwarding."
      );
    } finally {
      setProcessingId(null);
    }
  };

  const inputStyle =
    "w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-[#26745B] focus:ring-2 focus:ring-[#26745B]/20 focus:bg-white";

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="w-10 h-10 border-4 border-green-200 border-t-[#26745B] rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-7">

      {/* Heading */}
      <div>
        <h1 className="text-3xl font-bold text-[#173D34]">
          Forward Reports
        </h1>

        <p className="text-gray-500 mt-2">
          Forward approved road hazard reports to the concerned authorities.
        </p>
      </div>

      {/* Summary */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-4">
        <div className="w-14 h-14 rounded-xl bg-green-50 text-[#26745B] flex items-center justify-center text-2xl">
          <HiOfficeBuilding />
        </div>

        <div>
          <p className="text-sm text-gray-500">
            Reports awaiting forwarding
          </p>

          <h2 className="text-2xl font-bold text-[#173D34]">
            {approvedReports.length}
          </h2>
        </div>
      </div>

      {approvedReports.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center">
          <HiCheckCircle className="text-5xl text-green-500 mx-auto mb-3" />

          <h3 className="text-lg font-bold text-gray-700">
            No reports waiting for forwarding
          </h3>

          <p className="text-sm text-gray-500 mt-2">
            Approved reports will appear here.
          </p>
        </div>
      ) : (

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

          {/* Approved Reports */}
          <div className="space-y-4">

            <h2 className="font-bold text-lg text-[#173D34]">
              Approved Reports
            </h2>

            {approvedReports.map((report) => (
              <div
                key={report._id}
                className={`bg-white rounded-2xl border-2 p-5 shadow-sm transition ${
                  selectedId === report._id
                    ? "border-[#26745B] shadow-md"
                    : "border-gray-100 hover:border-green-200"
                }`}
              >
                <div className="flex justify-between items-start gap-3">

                  <div>
                    <p className="text-xs font-semibold text-gray-400">
                      {report.reportId}
                    </p>

                    <h3 className="text-lg font-bold text-gray-800 mt-1">
                      {report.title}
                    </h3>
                  </div>

                  <span className="px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-semibold">
                    Approved
                  </span>

                </div>

                <div className="flex items-center gap-2 text-sm text-gray-500 mt-3">
                  <HiLocationMarker className="text-[#26745B]" />
                  {report.location}
                </div>

                <p className="text-sm text-gray-500 mt-2">
                  Category: {report.category}
                </p>

                <button
                  type="button"
                  onClick={() => setSelectedId(report._id)}
                  className={`mt-5 w-full rounded-xl py-2.5 text-sm font-semibold transition ${
                    selectedId === report._id
                      ? "bg-[#173D34] text-white"
                      : "bg-green-50 text-[#26745B] hover:bg-[#26745B] hover:text-white"
                  }`}
                >
                  {selectedId === report._id
                    ? "Selected"
                    : "Select Report"}
                </button>
              </div>
            ))}

          </div>

          {/* Forwarding Form */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 h-fit">

            <div className="flex items-center gap-3 mb-6">

              <div className="w-11 h-11 rounded-xl bg-green-50 text-[#26745B] flex items-center justify-center text-xl">
                <HiPaperAirplane />
              </div>

              <div>
                <h2 className="text-xl font-bold text-[#173D34]">
                  Forwarding Details
                </h2>

                <p className="text-xs text-gray-500">
                  Assign the report to an Authority account
                </p>
              </div>

            </div>

            {!selectedId ? (

              <div className="bg-gray-50 rounded-xl p-8 text-center">
                <HiDocumentText className="text-4xl text-gray-300 mx-auto mb-2" />

                <p className="text-sm text-gray-500">
                  Select an approved report to continue.
                </p>
              </div>

            ) : (

              <form onSubmit={handleForward} className="space-y-5">

                {/* Department */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Department Name
                  </label>

                  <input
                    type="text"
                    name="department"
                    placeholder="e.g. Public Works Department"
                    value={formData.department}
                    onChange={handleChange}
                    className={inputStyle}
                    required
                  />
                </div>

                {/* Authority Assignment */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                    <HiUser className="text-[#26745B]" />
                    Assign Authority Account
                  </label>

                  <select
                    name="assignedAuthorityId"
                    value={formData.assignedAuthorityId}
                    onChange={handleChange}
                    className={inputStyle}
                    required
                  >
                    <option value="">
                      Select an Authority
                    </option>

                    {authorities.map((authority) => (
                      <option
                        key={authority._id}
                        value={authority._id}
                      >
                        {authority.userName} ({authority.email})
                      </option>
                    ))}

                  </select>

                  {authorities.length === 0 && (
                    <p className="text-xs text-red-500 mt-2">
                      No active Authority accounts available. Create an Authority account first.
                    </p>
                  )}
                </div>

                {/* Forwarding Method */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Forwarding Method
                  </label>

                  <select
                    name="method"
                    value={formData.method}
                    onChange={handleChange}
                    className={inputStyle}
                  >
                    <option value="Manual Submission">
                      Manual Submission
                    </option>

                    <option value="Email">
                      Email
                    </option>

                    <option value="Official Portal">
                      Official Portal
                    </option>
                  </select>
                </div>

                {/* Email */}
                {formData.method === "Email" && (
                  <div>
                    <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                      <HiMail className="text-[#26745B]" />
                      External Authority Email
                    </label>

                    <input
                      type="email"
                      name="email"
                      placeholder="authority@example.com"
                      value={formData.email}
                      onChange={handleChange}
                      className={inputStyle}
                      required
                    />
                  </div>
                )}

                {/* Phone */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                    <HiPhone className="text-[#26745B]" />
                    Authority Phone
                  </label>

                  <input
                    type="text"
                    name="phone"
                    placeholder="Enter contact number"
                    value={formData.phone}
                    onChange={handleChange}
                    className={inputStyle}
                  />
                </div>

                {/* Remarks */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Remarks
                  </label>

                  <textarea
                    name="remarks"
                    rows="4"
                    placeholder="Enter forwarding remarks..."
                    value={formData.remarks}
                    onChange={handleChange}
                    className={`${inputStyle} resize-none`}
                  />
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={
                    processingId !== null ||
                    authorities.length === 0
                  }
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#26745B] hover:bg-[#173D34] text-white py-3 font-semibold shadow-md shadow-green-900/10 transition disabled:opacity-60"
                >
                  <HiPaperAirplane />

                  {processingId === selectedId
                    ? "Forwarding..."
                    : "Forward & Assign Report"}
                </button>

              </form>
            )}

          </div>

        </div>
      )}

    </div>
  );
};

export default ForwardReports;
