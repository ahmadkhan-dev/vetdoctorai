import React, { useEffect, useMemo, useState } from "react";
import { getAdminSubscriptions } from "../../utils/api";
import { FiSearch, FiChevronLeft, FiChevronRight, FiRefreshCw, FiRepeat, FiClock, FiTrendingUp } from "react-icons/fi";
import StatCard from "./StatCard";
import SubscriptionDetails from "./SubscriptionDetails";

const STATUS_STYLES = {
  active: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  pending: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
  expired: "bg-gray-100 text-gray-600 ring-1 ring-gray-200",
  cancelled: "bg-red-50 text-red-700 ring-1 ring-red-200",
};

const AVATAR_COLORS = [
  "from-[#6c63ff] to-[#8b7cff]",
  "from-[#ff6584] to-[#ff8fa3]",
  "from-emerald-500 to-emerald-400",
  "from-amber-500 to-amber-400",
];
const avatarColor = (seed) => AVATAR_COLORS[seed.charCodeAt(0) % AVATAR_COLORS.length];
const initials = (name) =>
  (name || "?")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

const fmtDate = (d) => (d ? new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }) : "—");

const Subscriptions = () => {
  const [rows, setRows] = useState([]);
  const [summary, setSummary] = useState({ activeCount: 0, trialCount: 0, totalRevenue: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedSub, setSelectedSub] = useState(null);
  const perPage = 15;

  const load = async () => {
    setIsLoading(true);
    try {
      const res = await getAdminSubscriptions();
      setRows(Array.isArray(res?.data?.subscriptions) ? res.data.subscriptions : []);
      setSummary(res?.data?.summary || { activeCount: 0, trialCount: 0, totalRevenue: 0 });
    } catch (err) {
      console.error("Failed to fetch subscriptions:", err);
      setRows([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleUpdated = (updatedRow) => {
    setRows((prev) => prev.map((r) => (r.id === updatedRow.id ? { ...r, ...updatedRow } : r)));
    setSelectedSub((prev) => (prev ? { ...prev, ...updatedRow } : prev));
  };

  const filtered = useMemo(() => {
    return rows.filter((r) => {
      const matchesText =
        !filter ||
        (r.user_name || "").toLowerCase().includes(filter.toLowerCase()) ||
        (r.user_email || "").toLowerCase().includes(filter.toLowerCase()) ||
        (r.plan_name || "").toLowerCase().includes(filter.toLowerCase());
      const matchesStatus = statusFilter === "all" || r.status === statusFilter;
      return matchesText && matchesStatus;
    });
  }, [rows, filter, statusFilter]);

  const indexOfLast = currentPage * perPage;
  const indexOfFirst = indexOfLast - perPage;
  const current = filtered.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#6c63ff]"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Subscriptions</h2>
        <button
          onClick={load}
          className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          <FiRefreshCw /> Refresh
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <StatCard
          icon={<FiRepeat />}
          label="Active Subscriptions"
          value={summary.activeCount}
          gradient="from-[#6c63ff] to-[#8b7cff]"
        />
        <StatCard
          icon={<FiClock />}
          label="Active Trials"
          value={summary.trialCount}
          gradient="from-[#ff6584] to-[#ff8fa3]"
        />
        <StatCard
          icon={<FiTrendingUp />}
          label="Total Revenue"
          value={`$${Number(summary.totalRevenue).toFixed(2)}`}
          gradient="from-emerald-500 to-emerald-400"
        />
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <FiSearch className="text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-[#6c63ff] focus:border-transparent"
            placeholder="Search by name, email or plan..."
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="border border-gray-300 rounded-lg px-3 py-2 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-[#6c63ff]"
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="pending">Pending</option>
          <option value="expired">Expired</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-100">
            <thead className="bg-gray-50/80">
              <tr>
                {["User", "Plan", "Status", "Credits Left", "Period", "Started"].map((h) => (
                  <th key={h} className="px-6 py-3.5 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {current.length > 0 ? (
                current.map((r) => (
                  <tr
                    key={r.id}
                    onClick={() => setSelectedSub(r)}
                    className="hover:bg-gray-50/70 transition-colors cursor-pointer"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 bg-gradient-to-br ${avatarColor(r.user_name || r.user_email || "?")}`}>
                          {initials(r.user_name)}
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-gray-900 truncate">{r.user_name}</div>
                          <div className="text-xs text-gray-500 truncate">{r.user_email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{r.plan_name}</div>
                      <div className="text-xs text-gray-500">
                        ${r.price_usd} {r.is_recurring ? "/month" : "one-time"}
                        {r.is_trial ? " · trial" : ""}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full capitalize ${STATUS_STYLES[r.status] || "bg-gray-100 text-gray-700"}`}>
                        {r.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 font-medium">
                      {r.credits_remaining} / {r.plan_credits}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">Until used up</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{fmtDate(r.created_at)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-6 py-10 text-center text-sm text-gray-500">
                    No subscriptions found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
            <p className="text-sm text-gray-700">
              Showing <span className="font-medium">{indexOfFirst + 1}</span> to{" "}
              <span className="font-medium">{Math.min(indexOfLast, filtered.length)}</span> of{" "}
              <span className="font-medium">{filtered.length}</span> results
            </p>
            <nav className="inline-flex rounded-md shadow-sm -space-x-px">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
              >
                <FiChevronLeft className="h-5 w-5" />
              </button>
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
              >
                <FiChevronRight className="h-5 w-5" />
              </button>
            </nav>
          </div>
        )}
      </div>

      {selectedSub && (
        <div className="fixed z-50 inset-0 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500/75 transition-opacity" aria-hidden="true" onClick={() => setSelectedSub(null)} />
            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">
              &#8203;
            </span>
            <div className="inline-block align-bottom bg-white rounded-2xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <SubscriptionDetails
                subscription={selectedSub}
                onClose={() => setSelectedSub(null)}
                onUpdated={handleUpdated}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Subscriptions;
