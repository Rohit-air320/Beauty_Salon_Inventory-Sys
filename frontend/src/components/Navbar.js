
import React, { useState } from "react";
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
  const {
    username,
    displayName,
    profileImageUrl,
    logout,
  } = useAuth();

  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const nameToShow = displayName || username;
  const initials = nameToShow
    ? nameToShow.charAt(0).toUpperCase()
    : "U";

  const ProfileAvatar = () => (
    <div className="w-10 h-10 rounded-full overflow-hidden bg-primary-50 border border-line flex items-center justify-center flex-shrink-0">
      {profileImageUrl ? (
        <img
          src={profileImageUrl}
          alt="Profile"
          className="w-full h-full object-cover"
        />
      ) : (
        <span className="text-primary-600 font-semibold text-sm">
          {initials}
        </span>
      )}
    </div>
  );

  return (
    <nav className="bg-white border-b border-line px-4 md:px-6 sticky top-0 z-40">
      <div className="max-w-6xl mx-auto flex items-center justify-between">

        {/* Logo */}
        <span className="font-serif text-lg font-semibold text-ink py-4">
          Beauty Salon
        </span>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-6">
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

        {/* Desktop User Profile */}
        <div className="hidden md:flex items-center gap-3">
          <ProfileAvatar />

          <span className="text-sm text-ink-faint">
            {nameToShow}
          </span>

          <button
            onClick={handleLogout}
            className="text-sm font-medium text-ink-soft hover:text-danger transition-colors"
          >
            Logout
          </button>
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="md:hidden p-2 text-ink rounded-lg hover:bg-surface"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? (
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          ) : (
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile Navigation Menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-line py-3">
          <div className="flex flex-col gap-1">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-primary-50 text-primary-600"
                      : "text-ink-soft hover:bg-surface"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>

          <div className="border-t border-line mt-3 pt-3 px-4">
            <div className="flex items-center gap-3 mb-3">
              <ProfileAvatar />
              <p className="text-sm text-ink-faint">
                {nameToShow}
              </p>
            </div>

            <button
              onClick={handleLogout}
              className="text-sm font-medium text-danger"
            >
              Logout
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
