import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import RoleBasedRoute from './components/RoleBasedRoute';
import Chatbot from './components/Chatbot';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Modules from './pages/Modules';
import PhishingModule from './pages/PhishingModule';
import MalwareModule from './pages/MalwareModule';
import PasswordModule from './pages/PasswordModule';
import Simulation from './pages/Simulation';
import Quiz from './pages/Quiz';
import Results from './pages/Results';
import CertificationExam from './pages/CertificationExam';
import Certificate from './pages/Certificate';
import Assessment from './pages/Assessment';
import Challenge from './pages/Challenge';
import Badges from './pages/Badges';
import VerifyCertificate from './pages/VerifyCertificate';
import AdminPanel from './pages/AdminPanel';
import AdminChallenges from './pages/AdminChallenges';
import AdminBadges from './pages/AdminBadges';
import AdminCertificates from './pages/AdminCertificates';
import { useAuth } from './context/AuthContext';

function AppContent() {
  const { user } = useAuth();
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/dashboard" element={<RoleBasedRoute allowedRoles={['student']}><Dashboard /></RoleBasedRoute>} />
        <Route path="/modules" element={<RoleBasedRoute allowedRoles={['student']}><Modules /></RoleBasedRoute>} />
        <Route path="/modules/phishing" element={<RoleBasedRoute allowedRoles={['student']}><PhishingModule /></RoleBasedRoute>} />
        <Route path="/modules/malware" element={<RoleBasedRoute allowedRoles={['student']}><MalwareModule /></RoleBasedRoute>} />
        <Route path="/modules/password" element={<RoleBasedRoute allowedRoles={['student']}><PasswordModule /></RoleBasedRoute>} />
        <Route path="/simulation" element={<RoleBasedRoute allowedRoles={['student']}><Simulation /></RoleBasedRoute>} />
        <Route path="/assessment" element={<RoleBasedRoute allowedRoles={['student']}><Assessment /></RoleBasedRoute>} />
        <Route path="/challenge" element={<RoleBasedRoute allowedRoles={['student']}><Challenge /></RoleBasedRoute>} />
        <Route path="/badges" element={<RoleBasedRoute allowedRoles={['student']}><Badges /></RoleBasedRoute>} />
        <Route path="/verify-certificate" element={<VerifyCertificate />} />
        <Route path="/quiz/:slug" element={<RoleBasedRoute allowedRoles={['student']}><Quiz /></RoleBasedRoute>} />
        <Route path="/results" element={<RoleBasedRoute allowedRoles={['student']}><Results /></RoleBasedRoute>} />
        <Route path="/certification" element={<RoleBasedRoute allowedRoles={['student']}><CertificationExam /></RoleBasedRoute>} />
        <Route path="/certificate" element={<RoleBasedRoute allowedRoles={['student']}><Certificate /></RoleBasedRoute>} />

        <Route path="/admin/challenges" element={<RoleBasedRoute allowedRoles={['admin']}><AdminChallenges /></RoleBasedRoute>} />
        <Route path="/admin/badges" element={<RoleBasedRoute allowedRoles={['admin']}><AdminBadges /></RoleBasedRoute>} />
        <Route path="/admin/certificates" element={<RoleBasedRoute allowedRoles={['admin']}><AdminCertificates /></RoleBasedRoute>} />
        <Route path="/admin/:adminTab?" element={<RoleBasedRoute allowedRoles={['admin']}><AdminPanel /></RoleBasedRoute>} />
      </Routes>
      {user && <Chatbot />}
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}
