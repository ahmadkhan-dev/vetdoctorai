import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiUsers, FiRepeat, FiDollarSign, FiZap, FiRefreshCw } from "react-icons/fi";
import { getAdminDashboardStats } from "../../utils/api";
import StatCard from "./StatCard";

const fmtDay = (iso) => new Date(iso + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" });

// Small dependency-free line chart (SVG) -- the dashboard only needs two
// simple 7-point trend lines, so a full charting library wasn't worth the
// extra install (and extra JS payload on top of the subscription bundle).
const LineChart = ({ data, valueKey, color, formatValue }) => {
  const width = 600;
  const height = 180;
  const padding = 28;
  const values = data.map((d) => d[valueKey]);
  const max = Math.max(1, ...values);
  const stepX = (width - padding * 2) / Math.max(1, data.length - 1);
  const points = data.map((d, i) => {
    const x = padding + i * stepX;
    const y = height - padding - (d[valueKey] / max) * (height - padding * 2);
    return { x, y, d };
  });
  const path = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  const areaPath = `${path} L${points[points.length - 1].x},${height - padding} L${points[0].x},${height - padding} Z`;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-40">
      <defs>
        <linearGradient id={`grad-${valueKey}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 0.5, 1].map((f) => (
        <line
          key={f}
          x1={padding}
          x2={width - padding}
          y1={height - padding - f * (height - padding * 2)}
          y2={height - padding - f * (height - padding * 2)}
          stroke="#eef0f6"
          strokeWidth="1"
        />
      ))}
      <path d={areaPath} fill={`url(#grad-${valueKey})`} />
      <path d={path} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r="3.5" fill="white" stroke={color} strokeWidth="2" />
          <title>{`${fmtDay(p.d.day)}: ${formatValue(p.d[valueKey])}`}</title>
          <text x={p.x} y={height - 8} textAnchor="middle" fontSize="10" fill="#9ca3af">
            {fmtDay(p.d.day)}
          </text>
        </g>
      ))}
    </svg>
  );
};

const DashboardHome = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const load = async () => {
    setIsLoading(true);
    try {
      const res = await getAdminDashboardStats();
      setStats(res.data);
    } catch (err) {
      console.error("Failed to fetch dashboard stats:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (isLoading || !stats) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#6c63ff]"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Admin Dashboard</h2>
        <button
          onClick={load}
          className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          <FiRefreshCw /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          icon={<FiUsers />}
          label="Total Users"
          value={stats.totalUsers}
          gradient="from-[#6c63ff] to-[#8b7cff]"
          onClick={() => navigate("/admin/users")}
        />
        <StatCard
          icon={<FiRepeat />}
          label="Active Subscriptions"
          value={stats.activeSubscriptions}
          sub={`${stats.trialCount} on trial`}
          gradient="from-[#ff6584] to-[#ff8fa3]"
          onClick={() => navigate("/admin/subscriptions")}
        />
        <StatCard
          icon={<FiDollarSign />}
          label="Paid Revenue"
          value={`$${stats.paidRevenue.toFixed(2)}`}
          gradient="from-emerald-500 to-emerald-400"
          onClick={() => navigate("/admin/subscriptions")}
        />
        <StatCard
          icon={<FiZap />}
          label="Credits Outstanding"
          value={stats.creditsOutstanding}
          sub="across active subscriptions"
          gradient="from-amber-500 to-amber-400"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <h3 className="text-sm font-bold text-gray-700 mb-1">Revenue (Last 7 Days)</h3>
          <p className="text-2xl font-extrabold text-gray-900 mb-2">
            ${stats.revenueByDay.reduce((s, d) => s + d.revenue, 0).toFixed(2)}
          </p>
          <LineChart data={stats.revenueByDay} valueKey="revenue" color="#6c63ff" formatValue={(v) => `$${v.toFixed(2)}`} />
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <h3 className="text-sm font-bold text-gray-700 mb-1">AI Tool Calls (Last 7 Days)</h3>
          <p className="text-2xl font-extrabold text-gray-900 mb-2">
            {stats.toolCallsByDay.reduce((s, d) => s + d.toolCalls, 0)}
          </p>
          <LineChart data={stats.toolCallsByDay} valueKey="toolCalls" color="#ff6584" formatValue={(v) => `${v} calls`} />
        </div>
      </div>
    </div>
  );
};

export default DashboardHome;
