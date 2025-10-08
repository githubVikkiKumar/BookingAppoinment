import React, { useState, useEffect, useContext } from "react";
import { Bell, Menu } from "lucide-react"; // Icons
import { useNavigate } from "react-router-dom";
import { AppContext } from "../context/AppContext";

interface DoctorNavbarProps {
  onMenuToggle: () => void;
  isSidebarOpen: boolean;
}

const DoctorNavbar: React.FC<DoctorNavbarProps> = ({ onMenuToggle, isSidebarOpen }) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [doctor, setDoctor] = useState({ name: "Doctor", email: "" });
  const navigate = useNavigate();
  const context = useContext(AppContext);

  // Fetch doctor info from localStorage
  useEffect(() => {
    const storedDoctor = JSON.parse(localStorage.getItem("doctorData") || "{}");
    if (storedDoctor && storedDoctor.name) {
      setDoctor(storedDoctor);
    }
    // Load notifications for this doctor
    if (context && (storedDoctor?._id || storedDoctor?.id)) {
      context.loadNotificationsForDoctor(storedDoctor._id || storedDoctor.id);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("doctorData");
    navigate("/doctor-login"); // redirect to login page
  };

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="flex items-center justify-between px-4 py-3 md:px-6">
        
        {/* Sidebar Toggle (Mobile) */}
        <div className="flex items-center gap-2">
          <button
            className="md:hidden p-2 rounded-lg hover:bg-gray-100"
            onClick={onMenuToggle}
          >
            <Menu className="h-6 w-6 text-gray-700" />
          </button>
          <h1 className="text-xl font-bold text-blue-600">Doctor Dashboard</h1>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-4">
          {/* Notifications */}
          <button
            className="relative p-2 rounded-lg hover:bg-gray-100"
            onClick={() => navigate('/doctor-dashboard?tab=notifications')}
          >
            <Bell className="h-6 w-6 text-gray-700" />
            {context && context.notifications && context.notifications.some(n => !n.read) && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full">
                {context.notifications.filter(n => !n.read).length}
              </span>
            )}
          </button>

          {/* Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100"
            >
              <div className="h-8 w-8 flex items-center justify-center rounded-full bg-blue-500 text-white font-semibold">
                {doctor.name.charAt(0).toUpperCase()}
              </div>
              <span className="hidden md:block font-medium text-gray-700">
                {doctor.name}
              </span>
            </button>

            {/* Dropdown Menu */}
            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white border rounded-lg shadow-md py-2 z-50">
                <p className="px-4 py-2 text-sm text-gray-600 border-b">
                  {doctor.email || "No email"}
                </p>
                <button
                  onClick={() => navigate("/doctor-profile")}
                  className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100"
                >
                  Profile
                </button>
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default DoctorNavbar;
