import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import DashboardLayout from "./pages/DashboardLayout";
import { AuthContext } from "./context/AuthContext";
import OAuthSuccess from "./pages/OAuthSuccess";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import Contact from "./pages/Contact";
import CandidateList from "./pages/CandidateList";
import BinStatistics from "./pages/BinStatistics";


export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const adminToken = localStorage.getItem('adminToken');
    if (token) setIsAuthenticated(true);
    if (adminToken) setIsAdminAuthenticated(true);
  }, []);

  const login = (token) => {
    localStorage.setItem('token', token);
    setIsAuthenticated(true);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setIsAuthenticated(false);
  };

  const adminLogin = (token) => {
    localStorage.setItem('adminToken', token);
    setIsAdminAuthenticated(true);
  };

  const adminLogout = () => {
    localStorage.removeItem('adminToken');
    setIsAdminAuthenticated(false);
  };
const contactFields = [
  { name: 'name', label: 'Full Name', type: 'text', required: true, placeholder: 'Your name' },
  { name: 'email', label: 'Email', type: 'email', required: true, placeholder: 'you@example.com' },
  { name: 'phone', label: 'Phone Number', type: 'tel', required: true, placeholder: '+961 70 123 456' },
  { name: 'cv', label: 'Upload CV', type: 'file', required: true },
];


const handleContactSubmit = async (formData) => {
  try {
    const res = await fetch(`${import.meta.env.VITE_API_URL}/api/candidates/apply`, {
      method: 'POST',
      body: formData
    });
    if (!res.ok) throw new Error('Failed to submit form');
    alert('Form submitted successfully!');
  } catch (err) {
    alert('Submission failed: ' + err.message);
  }
};


  return (
    <AuthContext.Provider value={{
      isAuthenticated, login, logout,
      isAdminAuthenticated, adminLogin, adminLogout
    }}>
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" /> : <Login />} />
          <Route path="/dashboard" element={isAuthenticated ? <DashboardLayout /> : <Navigate to="/" />} />
          <Route path="/stats" element={isAuthenticated ? <BinStatistics /> : <Navigate to="/" />} />
          <Route path="/oauth-success" element={<OAuthSuccess />} />
          <Route path="/admin/login" element={isAdminAuthenticated ? <Navigate to="/admin/dashboard" /> : <AdminLogin />} />
          <Route path="/admin/dashboard" element={isAdminAuthenticated ? <AdminDashboard /> : <Navigate to="/admin/login" />} />
          <Route path="/contact" element={
            <Contact
              fields={contactFields}
              onSubmit={handleContactSubmit}
              submitButtonText="Send Message"
            />
          } />
          <Route path="/admin/candidates" element={<CandidateList />} />

        </Routes>
      </Router>
    </AuthContext.Provider>
  );
}
