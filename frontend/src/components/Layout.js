
import React from "react";
import Navbar from "./Navbar";

const Layout = ({ children }) => (
  <div className="min-h-screen bg-surface flex flex-col">
    <Navbar />

    <main className="max-w-6xl mx-auto w-full px-6 py-10 flex-1">
      {children}
    </main>

<footer className="border-t border-gray-200 bg-white px-6 py-4">
  <p className="text-center text-xs text-gray-500">
    © {new Date().getFullYear()} Beauty Salon. All rights reserved.
  </p>
</footer>
  </div>
);

export default Layout;
