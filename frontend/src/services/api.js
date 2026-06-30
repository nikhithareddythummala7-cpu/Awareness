import axios from 'axios';

const API = axios.create({ baseURL: 'http://localhost:5000/api' });

API.interceptors.request.use((config) => {
  try {
    const user = JSON.parse(localStorage.getItem('cyberShieldUser') || '{}');
    if (user.token) config.headers.Authorization = `Bearer ${user.token}`;
  } catch {}
  return config;
});

export const registerUser = (data) => API.post('/auth/register', data);
export const loginUser = (data) => API.post('/auth/login', data);
export const getProfile = () => API.get('/auth/profile');

export const getModules = () => API.get('/modules');
export const getModule = (slug) => API.get(`/modules/${slug}`);

export const getQuiz = (slug) => API.get(`/quiz/${slug}`);
export const submitQuiz = (data) => API.post('/quiz/submit', data);
export const getMyResults = () => API.get('/quiz/results/me');

export const getScenarios = () => API.get('/scenarios');
export const getScenario = (id) => API.get(`/scenarios/${id}`);
export const evaluateDecision = (data) => API.post('/scenarios/evaluate', data);

const handleNotFoundAsEmpty = async (request) => {
  try {
    return await request;
  } catch (err) {
    if (err.response?.status === 404) {
      return { data: null };
    }
    throw err;
  }
};

export const getAssessmentStatus = () => handleNotFoundAsEmpty(API.get('/assessment/me'));
export const submitAssessment = (data) => API.post('/assessment', data);

export const getTodayChallenge = () => handleNotFoundAsEmpty(API.get('/challenge/today'));
export const submitChallengeAttempt = (data) => API.post('/challenge/submit', data);
export const getChallengeHistory = () => API.get('/challenge/history');
export const getChallengeStats = () => API.get('/challenge/stats');

export const getStudentBadges = () => API.get('/badges');
export const getAdminChallenges = () => API.get('/challenge');
export const createChallenge = (data) => API.post('/challenge', data);
export const updateChallenge = (id, data) => API.put(`/challenge/${id}`, data);
export const deleteChallenge = (id) => API.delete(`/challenge/${id}`);

export const getAdminBadges = () => API.get('/badges/all');
export const createBadge = (data) => API.post('/badges', data);
export const updateBadge = (slug, data) => API.put(`/badges/${slug}`, data);
export const deleteBadge = (slug) => API.delete(`/badges/${slug}`);
export const getBadgeAnalytics = () => API.get('/badges/analytics');

export const getCertStatus = () => API.get('/cert/status');
export const submitCertExam = (data) => API.post('/cert/submit', data);
export const getMyCertificate = () => API.get('/cert/my');
export const verifyCertificate = (certificateId) => API.get(`/cert/verify/${certificateId}`);
export const getAdminCertificates = () => API.get('/cert');
export const revokeCertificate = (certificateId) => API.patch(`/cert/revoke/${certificateId}`);
export const reissueCertificate = (certificateId) => API.patch(`/cert/reissue/${certificateId}`);

export const sendChatMessage = (messages) => API.post('/chat/message', { messages });

export const createModule = (data) => API.post('/modules', data);
export const updateModule = (slug, data) => API.put(`/modules/${slug}`, data);
export const deleteModule = (slug) => API.delete(`/modules/${slug}`);

// Admin
export const getAdminStudents = () => API.get('/admin/students');
export const getAdminPerformance = () => API.get('/admin/performance');
export const assignQuiz = (data) => API.post('/admin/assign', data);
export const getAdminAssignments = () => API.get('/admin/assignments');
export const deleteAssignment = (id) => API.delete(`/admin/assignments/${id}`);
export const getAdminModules = () => API.get('/admin/modules');
export const getAdminCertifications = () => API.get('/admin/certifications');
export const getAdminAnalytics = () => API.get('/admin/analytics');

// Student — own assignments
export const getMyAssignments = () => API.get('/admin/assignments/mine');
