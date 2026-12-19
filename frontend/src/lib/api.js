
import axios from "axios";

const BACKEND_URL =
  process.env.REACT_APP_BACKEND_URL ||
  "https://tapash-saha-1.onrender.com";

export const API = `${BACKEND_URL}/api`;

const TOKEN_KEY = "tapash_auth_token";

const client = axios.create({
  baseURL: API,
  timeout: 20000,
});

// Add login token to every request
client.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// If the session expires, send the user back to login
client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new Event("tapash-auth-expired"));
    }

    return Promise.reject(error);
  }
);

export const api = {
  // Authentication
  login: (password) =>
    client.post("/auth/login", { password }).then((r) => r.data),

  // WhatsApp: send one approved template test
  sendWhatsAppTest: (to) =>
    client
      .post("/whatsapp/send-template", {
        to,
        body_parameters: [
          "Test Student",
          "1",
          "Test Month",
        ],
      })
      .then((r) => r.data),

  // WhatsApp: send fee reminders
  // Optional templateName keeps existing calls unchanged.
  sendWhatsAppFeeReminders: (
    month,
    studentIds,
    timeout = 20000,
    templateName = null
  ) =>
    client
      .post(
        "/whatsapp/send-fee-reminders",
        {
          month,
          student_ids: studentIds.map((id) => String(id)),
          ...(templateName ? { template_name: templateName } : {}),
        },
        { timeout }
      )
      .then((r) => r.data),

  // Batches
  listBatches: () =>
    client.get("/batches").then((r) => r.data),

  createBatch: (data) =>
    client.post("/batches", data).then((r) => r.data),

  updateBatch: (id, data) =>
    client.put(`/batches/${id}`, data).then((r) => r.data),

  deleteBatch: (id) =>
    client.delete(`/batches/${id}`).then((r) => r.data),

  // Students
  listStudents: () =>
    client.get("/students").then((r) => r.data),

  createStudent: (data) =>
    client.post("/students", data).then((r) => r.data),

  updateStudent: (id, data) =>
    client.put(`/students/${id}`, data).then((r) => r.data),

  // Safe bulk Board CSV import.
  // Updates ONLY the Board field.
  // Does not create/delete students or modify fees/payments/batches.
  importStudentBoards: (rows) =>
    client
      .post("/students/import-board", { rows })
      .then((r) => r.data),

  moveStudent: (id, batch_id) =>
    client
      .post(`/students/${id}/move`, { batch_id })
      .then((r) => r.data),

  deleteStudent: (id) =>
    client.delete(`/students/${id}`).then((r) => r.data),

  // Individual EduNotes fee-history synchronization
  syncEdunotesFees: (id) =>
    client
      .post(`/students/${id}/sync-edunotes-fees`)
      .then((r) => r.data),

  // Batch-wise EduNotes synchronization
  syncEdunotesBatch: (batchId) =>
    client
      .post(
        `/students/batch/${batchId}/sync-edunotes-fees/background`
      )
      .then((r) => r.data),

  // Check the status of a background EduNotes batch sync
  getEdunotesBatchSyncStatus: (jobId) =>
    client
      .get(`/students/batch-sync/jobs/${encodeURIComponent(jobId)}`)
      .then((r) => r.data),

  // List all unresolved EduNotes batch sync jobs
  listEdunotesBatchSyncJobs: () =>
    client
      .get("/students/batch-sync/jobs")
      .then((r) => r.data),

  // Retry a failed or partially failed batch sync
  retryEdunotesBatchSyncJob: (jobId) =>
    client
      .post(
        `/students/batch-sync/jobs/${encodeURIComponent(jobId)}/retry`
      )
      .then((r) => r.data),

  // Dismiss a failed or partially failed batch sync notification
  dismissEdunotesBatchSyncJob: (jobId) =>
    client
      .post(
        `/students/batch-sync/jobs/${encodeURIComponent(jobId)}/dismiss`
      )
      .then((r) => r.data),

  // Payments
  listPayments: (params = {}) =>
    client.get("/payments", { params }).then((r) => r.data),

  createPayment: (data) =>
    client.post("/payments", data, { timeout: 60000 }).then((r) => r.data),

  deletePayment: (id) =>
    client.delete(`/payments/${id}`).then((r) => r.data),

  // Background EduNotes payment synchronization
  listPaymentSyncJobs: () =>
    client
      .get("/payment-sync/jobs")
      .then((r) => r.data),

  retryPaymentSyncJob: (jobId) =>
    client
      .post(
        `/payment-sync/jobs/${encodeURIComponent(jobId)}/retry`
      )
      .then((r) => r.data),

  dismissPaymentSyncJob: (jobId) =>
    client
      .post(
        `/payment-sync/jobs/${encodeURIComponent(jobId)}/dismiss`
      )
      .then((r) => r.data),

  // Events
  listEvents: () =>
    client.get("/events").then((r) => r.data),

  createEvent: (data) =>
    client.post("/events", data).then((r) => r.data),

  deleteEvent: (id) =>
    client.delete(`/events/${id}`).then((r) => r.data),

  // Attendance
  listAttendance: (params = {}) =>
    client.get("/attendance", { params }).then((r) => r.data),

  saveAttendance: (records) =>
    client
      .post("/attendance/bulk", { records })
      .then((r) => r.data),

  deleteAttendance: (id) =>
    client.delete(`/attendance/${id}`).then((r) => r.data),

  // Settings and activity
  getSettings: () =>
    client.get("/settings").then((r) => r.data),

  updateSettings: (data) =>
    client.put("/settings", data).then((r) => r.data),

  listActivities: () =>
    client.get("/activities").then((r) => r.data),

  // Export and import
  exportAll: () =>
    client.get("/export").then((r) => r.data),

  importAll: (data) =>
    client.post("/import", data).then((r) => r.data),

  seed: () =>
    client.post("/seed").then((r) => r.data),

  reset: () =>
    client.post("/reset").then((r) => r.data),
};
