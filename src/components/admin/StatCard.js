import React from "react";

// Shared across every admin page's summary row (DashboardHome, Subscriptions,
// ...) so a stat card looks the same everywhere instead of each page styling
// its own variant.
const StatCard = ({ icon, label, value, sub, gradient, onClick }) => (
  <div
    onClick={onClick}
    className={`bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex items-start gap-4 ${onClick ? "cursor-pointer hover:shadow-md transition-shadow" : ""}`}
  >
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl text-white shrink-0 bg-gradient-to-br ${gradient}`}>
      {icon}
    </div>
    <div className="min-w-0">
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{label}</p>
      <p className="text-2xl font-extrabold text-gray-900 mt-0.5">{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  </div>
);

export default StatCard;
