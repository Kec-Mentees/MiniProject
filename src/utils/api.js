const TOKEN_STORAGE_KEY = 'civicsolve_access_token';

export const API_BASE_URL = (
  import.meta.env?.VITE_API_BASE_URL || 'http://localhost:8080/api/v1'
).replace(/\/+$/, '');

export function getAccessToken() {
  try {
    return sessionStorage.getItem(TOKEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function setAccessToken(token) {
  try {
    if (!token) {
      sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    } else {
      sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
    }
  } catch {
    // ignore storage errors
  }
}

export class ApiError extends Error {
  constructor(message, status, fieldErrors = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export async function apiRequest(path, options = {}) {
  const { method = 'GET', body, isFormData = false, auth = true } = options;
  const headers = {};

  if (auth) {
    const token = getAccessToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  let payload;
  if (body !== undefined) {
    if (isFormData) {
      payload = body;
    } else {
      headers['Content-Type'] = 'application/json';
      payload = JSON.stringify(body);
    }
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: payload,
    });
  } catch {
    throw new ApiError(
      'Unable to reach the CivicSolve server. Make sure the backend is running.',
      0
    );
  }

  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    const message = data?.message || `Request failed (${response.status})`;
    throw new ApiError(message, response.status, data?.fieldErrors || {});
  }

  return data;
}

function buildQuery(params = {}) {
  const search = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '' && v !== 'All') {
      search.set(k, String(v));
    }
  }
  const qs = search.toString();
  return qs ? `?${qs}` : '';
}

export const api = {
  // Auth
  login: (email, password, role) =>
    apiRequest('/auth/login', { method: 'POST', body: { email, password, role }, auth: false }),
  signup: (payload) =>
    apiRequest('/auth/signup', { method: 'POST', body: payload, auth: false }),
  resendSignupOtp: (email) =>
    apiRequest('/auth/signup/resend', { method: 'POST', body: { email }, auth: false }),
  verifySignupOtp: (email, code) =>
    apiRequest('/auth/signup/verify', { method: 'POST', body: { email, code }, auth: false }),
  requestPasswordReset: (email) =>
    apiRequest('/auth/password-reset', { method: 'POST', body: { email }, auth: false }),
  resendPasswordResetCode: (email) =>
    apiRequest('/auth/password-reset/resend', { method: 'POST', body: { email }, auth: false }),
  verifyPasswordResetCode: (email, code) =>
    apiRequest('/auth/password-reset/verify', { method: 'POST', body: { email, code }, auth: false }),
  completePasswordReset: (email, resetToken, newPassword) =>
    apiRequest('/auth/password-reset/complete', {
      method: 'POST',
      body: { email, resetToken, newPassword },
      auth: false,
    }),
  listColleges: () => apiRequest('/auth/colleges', { auth: false }),
  me: () => apiRequest('/auth/me'),
  updateMyProfile: (payload) => apiRequest('/auth/me', { method: 'PUT', body: payload }),

  // Uploads
  getUploadConfig: () => apiRequest('/uploads/config', { auth: false }),
  uploadPhotoToBackend: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiRequest('/uploads/photo', { method: 'POST', body: formData, isFormData: true });
  },
  uploadProjectFileToBackend: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiRequest('/uploads/project-file', {
      method: 'POST',
      body: formData,
      isFormData: true,
    });
  },

  // Problems
  listApprovedProblems: (params) => apiRequest(`/problems${buildQuery(params)}`),
  listMyProblems: () => apiRequest('/problems/mine'),
  getProblemDetail: (id) => apiRequest(`/problems/${encodeURIComponent(id)}`),
  createProblem: (payload) => apiRequest('/problems', { method: 'POST', body: payload }),
  expressInterest: (problemId) =>
    apiRequest(`/problems/${encodeURIComponent(problemId)}/interest`, { method: 'POST' }),

  // Student
  getMyWorks: () => apiRequest('/student/works'),
  getMyProjects: () => apiRequest('/student/projects'),
  uploadProject: (payload) => apiRequest('/projects', { method: 'POST', body: payload }),

  // Industry
  getMySuggestions: () => apiRequest('/industry/suggestions/mine'),
  createSuggestion: (payload) => apiRequest('/suggestions', { method: 'POST', body: payload }),
  getIndustryReviews: (industryId) =>
    apiRequest(`/industries/${encodeURIComponent(industryId)}/reviews`),
  upsertIndustryReview: (industryId, payload) =>
    apiRequest(`/industries/${encodeURIComponent(industryId)}/reviews`, {
      method: 'PUT',
      body: payload,
    }),

  // Collaborations & Chats
  chooseIndustry: (payload) => apiRequest('/collaborations', { method: 'POST', body: payload }),
  undoIndustryRejection: (problemId, industryId) =>
    apiRequest(`/collaborations${buildQuery({ problemId, industryId })}`, { method: 'DELETE' }),
  listMyChats: () => apiRequest('/chats'),
  getChat: (chatId) => apiRequest(`/chats/${encodeURIComponent(chatId)}`),
  sendMessage: (chatId, text) =>
    apiRequest(`/chats/${encodeURIComponent(chatId)}/messages`, {
      method: 'POST',
      body: { text },
    }),

  // Reports
  getMyReports: () => apiRequest('/reports/mine'),
  submitReport: (payload) => apiRequest('/reports', { method: 'POST', body: payload }),

  // Admin
  adminDashboard: () => apiRequest('/admin/dashboard'),
  adminListProblems: (params) => apiRequest(`/admin/problems${buildQuery(params)}`),
  adminVerifyProblem: (problemId, payload) =>
    apiRequest(`/admin/problems/${encodeURIComponent(problemId)}/verify`, {
      method: 'POST',
      body: payload,
    }),
  adminListUsers: (params) => apiRequest(`/admin/users${buildQuery(params)}`),
  adminReviewCollege: (userId, decision) =>
    apiRequest(`/admin/users/${encodeURIComponent(userId)}/college-review`, {
      method: 'PATCH',
      body: { decision },
    }),
  adminRemoveUser: (userId) =>
    apiRequest(`/admin/users/${encodeURIComponent(userId)}`, { method: 'DELETE' }),
  adminListWorks: (params) => apiRequest(`/admin/works${buildQuery(params)}`),
  adminListSuggestions: (params) => apiRequest(`/admin/suggestions${buildQuery(params)}`),
  adminListCollaborations: (params) => apiRequest(`/admin/collaborations${buildQuery(params)}`),
  adminListChats: (params) => apiRequest(`/admin/chats${buildQuery(params)}`),
  adminListProjects: () => apiRequest('/admin/projects'),
  adminListReports: (params) => apiRequest(`/admin/reports${buildQuery(params)}`),
  adminUpdateReport: (reportId, payload) =>
    apiRequest(`/admin/reports/${encodeURIComponent(reportId)}`, {
      method: 'PATCH',
      body: payload,
    }),
  adminListReviews: (params) => apiRequest(`/admin/reviews${buildQuery(params)}`),
  adminDeleteReview: (reviewId) =>
    apiRequest(`/admin/reviews/${encodeURIComponent(reviewId)}`, { method: 'DELETE' }),
};
