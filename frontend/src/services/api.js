import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getProfile: () => api.get('/auth/profile'),
};

export const doctorsAPI = {
  getDoctors: (department) => api.get('/doctors', { params: { department } }),
  getDoctorById: (id) => api.get(`/doctors/${id}`),
  getDoctorAppointments: (id) => api.get(`/doctors/${id}/appointments`),
  updateAppointmentStatus: (appointmentId, status) =>
    api.put(`/doctors/appointments/${appointmentId}`, { status }),
};

export const appointmentsAPI = {
  createAppointment: (appointmentData) => api.post('/appointments', appointmentData),
  getUserAppointments: () => api.get('/appointments'),
  getAppointmentById: (id) => api.get(`/appointments/${id}`),
  updateAppointment: (id, appointmentData) => api.put(`/appointments/${id}`, appointmentData),
  cancelAppointment: (id) => api.delete(`/appointments/${id}`),
  getQueueStatus: (id) => api.get(`/appointments/${id}/queue`),
};

export const recordsAPI = {
  getPatientRecord: (patientId) => api.get(`/records/${patientId}`),
  updatePatientInfo: (patientId, info) => api.put(`/records/${patientId}/info`, info),
  addPrescription: (patientId, prescriptionData) => api.post(`/records/${patientId}/prescriptions`, prescriptionData),
};

export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
};

export const billingAPI = {
  createBill: (billData) => api.post('/billing', billData),
  getBills: (patientId) => api.get('/billing', { params: { patient: patientId } }),
  updateBillStatus: (id, status) => api.put(`/billing/${id}/status`, { status }),
};

export const botAPI = {
  sendMessage: (message) => api.post('/bot/chat', { message }),
  getRules: () => api.get('/bot/rules'),
  createRule: (ruleData) => api.post('/bot/rules', ruleData),
  deleteRule: (id) => api.delete(`/bot/rules/${id}`),
};

export const symptomsAPI = {
  checkSymptoms: (symptoms) => api.post('/symptoms/check', { symptoms }),
};

export const pharmacyAPI = {
  getMedicines: () => api.get('/pharmacy'),
  addMedicine: (medData) => api.post('/pharmacy', medData),
  updateStock: (id, stockData) => api.put(`/pharmacy/${id}/stock`, stockData),
};

export const feedbackAPI = {
  submitFeedback: (feedbackData) => api.post('/feedback', feedbackData),
  getFeedbacks: () => api.get('/feedback'),
};

export const labsAPI = {
  requestHomeSample: (labData) => api.post('/labs/request', labData),
  getRequests: () => api.get('/labs/request'),
};

export const familyAPI = {
  getMembers: () => api.get('/family'),
  addMember: (memberData) => api.post('/family', memberData),
};

export const insuranceAPI = {
  getInsurance: () => api.get('/insurance'),
  addInsurance: (insuranceData) => api.post('/insurance', insuranceData),
};

export const wearablesAPI = {
  syncData: () => api.post('/wearables/sync'),
  getData: () => api.get('/wearables'),
};

export const bedsAPI = {
  getBeds: () => api.get('/beds'),
  addBed: (bedData) => api.post('/beds', bedData),
  updateBedStatus: (id, data) => api.put(`/beds/${id}`, data),
};

export const staffAPI = {
  getStaff: () => api.get('/staff'),
  addStaff: (staffData) => api.post('/staff', staffData),
  markAttendance: (id, statusData) => api.post(`/staff/${id}/attendance`, statusData),
};

export default api;
