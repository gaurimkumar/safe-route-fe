

import AxiosConfig from "./AxiosConfig";
import { BaseURL } from "./BASEURL";

// Add JWT token for normal requests
const appendToken = () => {
    let token = localStorage.getItem('token');

    let headers = {
        authorization: `Bearer ${token}`
    };

    return headers;
};

// Add JWT token for multipart/form-data requests
const appendTokenWithMult = () => {
    let token = localStorage.getItem('token');

    let headers = {
        authorization: `Bearer ${token}`
    };

    return headers;
};



// ================= AUTHENTICATION =================

// Register
export const registerUser = async (reqBody) => {
    return await AxiosConfig("post", `${BaseURL}/register`, reqBody);
};

// Login
export const loginUser = async (reqBody) => {
    return await AxiosConfig("post", `${BaseURL}/login`, reqBody);
};

// Get logged-in user profile
export const getProfile = async () => {
    return await AxiosConfig("get", `${BaseURL}/getProfile`, "", appendToken());
};

// Update profile
export const updateProfile = async (reqBody) => {
    return await AxiosConfig("patch", `${BaseURL}/updateProfile`, reqBody, appendTokenWithMult());
};


// ================= HAZARD REPORTS =================

// Add hazard report
export const addHazard = async (reqBody) => {
    return await AxiosConfig("post", `${BaseURL}/addHazard`, reqBody, appendTokenWithMult());
};


// Get all hazard reports
export const getAllHazards = async () => {
    return await AxiosConfig("get", `${BaseURL}/getAllHazards`, "", appendToken());
};


// Get my hazard reports
export const getMyHazards = async () => {
    return await AxiosConfig("get", `${BaseURL}/getMyHazards`, "", appendToken());
};

// Get single hazard
export const getSingleHazard = async (id) => {
    return await AxiosConfig("get", `${BaseURL}/${id}/getHazard`, "", appendToken());
};

// Update hazard
export const updateHazard = async (id, reqBody) => {
    return await AxiosConfig("patch", `${BaseURL}/${id}/updateHazard`, reqBody, appendTokenWithMult());
};

// Delete hazard
export const deleteHazard = async (id) => {
    return await AxiosConfig("delete", `${BaseURL}/${id}/deleteHazard`, {}, appendToken());
};


// ================= COMMUNITY VERIFICATION =================

// Verify hazard
export const verifyHazard = async (id, reqBody) => {
    return await AxiosConfig("patch", `${BaseURL}/${id}/verifyHazard`, reqBody, appendToken());
};

// Upload evidence
export const uploadEvidence = async (id, reqBody) => {
    return await AxiosConfig("post", `${BaseURL}/${id}/uploadEvidence`, reqBody, appendTokenWithMult());
};

// ================= ADMIN =================

// Get admin dashboard statistics
export const getDashboardStats = async () => {
    return await AxiosConfig("get", `${BaseURL}/admin/getDashboardStats`, "", appendToken());
};

// Get all users
export const getAllUsers = async () => {
    return await AxiosConfig("get", `${BaseURL}/admin/getAllUsers`, "", appendToken());
};

// Get all active Authority accounts
export const getAllAuthorities = async () => {
    return await AxiosConfig( "get",`${BaseURL}/admin/getAllAuthorities`, "", appendToken());
};

// Delete user
export const deleteUser = async (id) => {
    return await AxiosConfig("delete", `${BaseURL}/admin/${id}/deleteUser`, {}, appendToken());
};

// Review hazard (approve/reject)
export const reviewHazard = async (id, reqBody) => {
    return await AxiosConfig("patch", `${BaseURL}/admin/${id}/reviewHazard`, reqBody, appendToken());
};

// Forward hazard to authorities
export const forwardHazard = async (id, reqBody) => {
    return await AxiosConfig("post", `${BaseURL}/admin/${id}/forwardHazard`, reqBody, appendToken());
};

// Update authority tracking
export const updateAuthorityTracking = async (id, reqBody) => {
    return await AxiosConfig("patch", `${BaseURL}/admin/${id}/updateAuthorityTracking`, reqBody, appendToken());
};


// ================= NOTIFICATIONS =================

// Get notifications
export const getNotifications = async () => {
    return await AxiosConfig("get", `${BaseURL}/getNotifications`, "", appendToken());
};

// Mark notification as read
export const markNotificationRead = async (id) => {
    return await AxiosConfig("patch", `${BaseURL}/notifications/${id}/read`, {}, appendToken());
};


// Nearby emergency facilities
export const getNearbyFacilities = async (latitude, longitude) =>
  await AxiosConfig( "get",`${BaseURL}/getNearbyFacilities?latitude=${latitude}&longitude=${longitude}`,"",appendToken()
  );



// ================= AUTHORITY APIs =================

// Get all reports assigned to logged-in Authority
export const getAssignedReports = async () => {
    return await AxiosConfig(
        "get",
        `${BaseURL}/authority/getAssignedReports`,
        "",
        appendToken()
    );
};

// Get one assigned report
export const getAssignedReport = async (id) => {
    return await AxiosConfig(
        "get",
        `${BaseURL}/authority/${id}/getAssignedReport`,
        "",
        appendToken()
    );
};

// Accept assigned report
export const acceptAssignedReport = async (id) => {
    return await AxiosConfig(
        "patch",
        `${BaseURL}/authority/${id}/acceptReport`,
        {},
        appendToken()
    );
};

// Reject assigned report
export const rejectAssignedReport = async (id, reqBody) => {
    return await AxiosConfig(
        "patch",
        `${BaseURL}/authority/${id}/rejectReport`,
        reqBody,
        appendToken()
    );
};

// Update repair progress and remarks
export const updateRepairProgress = async (id, reqBody) => {
    return await AxiosConfig(
        "patch",
        `${BaseURL}/authority/${id}/updateRepairProgress`,
        reqBody,
        appendToken()
    );
};

// Upload completion evidence
export const uploadCompletionEvidence = async (id, reqBody) => {
    return await AxiosConfig(
        "post",
        `${BaseURL}/authority/${id}/uploadCompletionEvidence`,
        reqBody,
        appendTokenWithMult()
    );
};

  