
import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const links = [
  { to: "/dashboard", label: "Dashboard", icon: "⌂" },
  { to: "/services", label: "Services", icon: "✦" },
  { to: "/inventory", label: "Inventory", icon: "▦" },
  { to: "/work-entries", label: "Work Entries", icon: "▤" },
  { to: "/expenses", label: "Expenses", icon: "₹" },
  { to: "/reports", label: "Reports", icon: "▥" },
  { to: "/settings", label: "Settings", icon: "⚙" },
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

  const nameToShow = displayName || username || "User";
  const initials = nameToShow.charAt(0).toUpperCase();

  const ProfileAvatar = () => (
    <div className="h-10 w-10 shrink-0 overflow-hidden rounded-xl border-2 border-violet-100 bg-gradient-to-br from-violet-100 to-indigo-100 flex items-center justify-center shadow-sm">
      {profileImageUrl ? (
        <img
          src={profileImageUrl}
          alt="Profile"
          className="h-full w-full object-cover"
        />
      ) : (
        <span className="text-sm font-bold text-violet-700">
          {initials}
        </span>
      )}
    </div>
  );

  const navLinkClass = ({ isActive }) =>
    `group relative flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all duration-200 ${
      isActive
        ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-200"
        : "text-gray-500 hover:bg-violet-50 hover:text-violet-700"
    }`;

  return (
    <nav className="sticky top-0 z-40 border-b border-violet-100/80 bg-white/95 px-4 shadow-sm backdrop-blur-xl md:px-6">
      <div className="mx-auto flex min-h-[76px] max-w-[1500px] items-center justify-between gap-4">

        {/* Brand */}
        
{/* Brand */}
<NavLink
  to="/dashboard"
  className="font-serif text-lg font-semibold text-ink py-4"
>
  Beauty Salon
</NavLink>


        {/* Desktop Navigation */}
        <div className="hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={navLinkClass}
            >
              <span className="text-base transition-transform duration-200 group-hover:scale-110">
                {link.icon}
              </span>
              {link.label}
            </NavLink>
          ))}
        </div>

        {/* Desktop Profile */}
        <div className="hidden shrink-0 items-center gap-3 lg:flex">
          <div className="flex items-center gap-2.5 rounded-xl border border-violet-100 bg-violet-50/60 p-2 pr-4 transition-colors hover:bg-violet-50">
            <ProfileAvatar />
            <div className="max-w-[120px]">
              <p className="truncate text-sm font-bold text-gray-800">
                {nameToShow}
              </p>
              <p className="text-[10px] font-medium text-violet-600">
                Administrator
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-semibold text-gray-500 transition-all duration-200 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
          >
            Logout ↗
          </button>
        </div>

        {/* Mobile / Tablet Menu Button */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-violet-100 bg-violet-50 text-xl text-violet-700 transition-all hover:bg-violet-100 lg:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* Mobile / Tablet Navigation */}
      {menuOpen && (
        <div className="border-t border-violet-100 bg-white py-4 lg:hidden">
          <div className="mx-auto max-w-[1500px] space-y-1">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-all ${
                    isActive
                      ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-200"
                      : "text-gray-600 hover:bg-violet-50 hover:text-violet-700"
                  }`
                }
              >
                <span className="w-6 text-center text-lg">
                  {link.icon}
                </span>
                {link.label}
              </NavLink>
            ))}
          </div>

          <div className="mx-auto mt-4 flex max-w-[1500px] items-center justify-between border-t border-violet-100 px-2 pt-4">
            <div className="flex min-w-0 items-center gap-3">
              <ProfileAvatar />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-gray-800">
                  {nameToShow}
                </p>
                <p className="text-xs text-violet-600">
                  Administrator
                </p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="rounded-xl px-4 py-2 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50"
            >
              Logout ↗
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
