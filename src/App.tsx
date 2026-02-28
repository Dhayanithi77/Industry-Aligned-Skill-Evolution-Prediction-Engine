import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { User } from "./types";
import Login from "./components/Auth/Login";
import Register from "./components/Auth/Register";
import StudentDashboard from "./components/Dashboard/StudentDashboard";
import CollegeDashboard from "./components/Dashboard/CollegeDashboard";
import EnterpriseDashboard from "./components/Dashboard/EnterpriseDashboard";
import Navbar from "./components/Navbar";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  if (loading) return <div className="flex items-center justify-center h-screen">Loading...</div>;

  return (
    <Router>
      <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
        {user && <Navbar user={user} onLogout={handleLogout} />}
        <main className="container mx-auto px-4 py-8">
          <Routes>
            <Route path="/login" element={!user ? <Login onLogin={setUser} /> : <Navigate to="/" />} />
            <Route path="/register" element={!user ? <Register onLogin={setUser} /> : <Navigate to="/" />} />
            
            <Route path="/" element={
              user ? (
                user.role === 'student' ? <StudentDashboard user={user} /> :
                user.role === 'college' ? <CollegeDashboard user={user} /> :
                <EnterpriseDashboard user={user} />
              ) : <Navigate to="/login" />
            } />
          </Routes>
        </main>
      </div>
    </Router>
  );
}
