
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(username, password);
      navigate("/dashboard");
    } catch (err) {
      setError("Invalid username or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-white">

      {/* Left Branding Sidebar */}
      <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#774D78] via-[#805B81] to-[#916F92] p-12 xl:p-16 text-white">

        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full border border-white/10" />
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full border border-white/10" />

        <div className="relative z-10">
          <h2 className="font-serif text-2xl font-semibold tracking-wide">
            Beauty Salon
          </h2>
          <div className="mt-3 h-1 w-12 rounded-full bg-[#a9b9d2]" />
        </div>

        <div className="relative z-10 max-w-lg">
          <p className="mb-5 text-sm font-medium uppercase tracking-[0.18em] text-[#c3d0e2]">
            Salon Management System
          </p>

          <h1 className="font-serif text-5xl font-semibold leading-tight xl:text-6xl">
            Manage your salon.
            <br />
            <span className="text-[#c3d0e2]">
              Simplify your business.
            </span>
          </h1>

          <p className="mt-7 max-w-md text-base leading-8 text-slate-200/80">
            Manage services, inventory, daily revenue and expenses
            with a simple and organized management experience.
          </p>
        </div>

        <div className="relative z-10 border-t border-white/15 pt-6">
          <p className="text-xs tracking-wide text-slate-300">
            © {new Date().getFullYear()} Beauty Salon. All rights reserved.
          </p>
        </div>
      </div>

      {/* Right Login Section */}
      <div className="flex min-h-screen items-center justify-center bg-[#F8F3F8] px-6 py-12 sm:px-10">

        <div className="w-full max-w-md">

          {/* Mobile Brand */}
          <div className="mb-10 lg:hidden">
            <h2 className="font-serif text-2xl font-semibold text-[#344b68]">
              Beauty Salon
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Salon Management System
            </p>
          </div>

          <div className="mb-9">
            <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-[#647995]">
              Welcome Back
            </p>

            <h2 className="text-3xl font-semibold tracking-tight text-[#26364d]">
              Sign in to your account
            </h2>

            <p className="mt-3 text-sm leading-6 text-gray-500">
              Enter your credentials to access your dashboard.
            </p>
          </div>

          {/* Login Card */}
          <div className="rounded-2xl border border-[#e5e9f0] bg-white p-7 shadow-[0_12px_40px_rgba(38,54,77,0.06)] sm:p-9">

            <form onSubmit={handleSubmit} className="space-y-6">

              {/* Username */}
              <div>
                <label className="mb-2 block text-sm font-medium text-[#374151]">
                  Username
                </label>

                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin"
                  autoComplete="username"
                  required
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3.5 text-sm text-gray-800 outline-none transition-all placeholder:text-gray-400 focus:border-[#647995] focus:ring-4 focus:ring-[#647995]/10"
                />
              </div>

              {/* Password */}
              <div>
                <label className="mb-2 block text-sm font-medium text-[#374151]">
                  Password
                </label>

                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="admin1234"
                    autoComplete="current-password"
                    required
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3.5 pr-16 text-sm text-gray-800 outline-none transition-all placeholder:text-gray-400 focus:border-[#647995] focus:ring-4 focus:ring-[#647995]/10"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#647995] hover:text-[#344b68]"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {/* Error */}
              {error && (
                <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                  {error}
                </p>
              )}

              {/* Login Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-[#AF8EB1] py-3.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-[#26364d] hover:shadow-md focus:outline-none focus:ring-4 focus:ring-[#647995]/20 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Sign In"}
              </button>

            </form>
          </div>

          <p className="mt-7 text-center text-xs text-gray-400">
            Secure access to your salon management system.
          </p>

        </div>
      </div>
    </div>
  );
};

export default Login;
