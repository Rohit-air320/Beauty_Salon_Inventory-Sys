import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const links = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/services", label: "Services" },
  { to: "/inventory", label: "Inventory" },
  { to: "/work-entries", label: "Work Entries" },
  { to: "/expenses", label: "Expenses" },
  { to: "/reports", label: "Reports" },
  { to: "/settings", label: "Settings" },
];

const Navbar = () => {
  const { username, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="bg-white border-b border-line px-6 sticky top-0 z-40">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-10">
          <span className="font-serif text-lg font-semibold text-ink py-4">Beauty Salon</span>
          <div className="hidden md:flex gap-6 h-full">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `text-sm font-medium py-4 border-b-2 transition-colors ${
                    isActive
                      ? "border-primary-500 text-ink"
                      : "border-transparent text-ink-faint hover:text-ink"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-ink-faint hidden sm:inline">{username}</span>
          <button
            onClick={handleLogout}
            className="text-sm font-medium text-ink-soft hover:text-danger transition-colors"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
