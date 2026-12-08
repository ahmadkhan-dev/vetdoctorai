import React, { useEffect, useState } from "react";
import { FiRefreshCw, FiPhone, FiMail } from "react-icons/fi";
import { getConsultationBookings } from "../../utils/api";

const PLATFORM_LABELS = { "google-meet": "Google Meet", whatsapp: "WhatsApp Video", "phone-call": "Phone Call" };

const Bookings = () => {
  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchBookings = async () => {
    setIsLoading(true);
    try {
      const res = await getConsultationBookings();
      setBookings(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Failed to fetch bookings:", err);
      setBookings([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchBookings(); }, []);

  const formatSlot = (b) => {
    const d = new Date(b.slot_utc);
    const tz = b.timezone || "America/New_York";
    try {
      return d.toLocaleString(undefined, { timeZone: tz, weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) + ` (${tz.replace("_", " ")})`;
    } catch (e) {
      return d.toISOString();
    }
  };

  return (
    <div className="p-2 md:p-4">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Consultation Bookings</h1>
        <button onClick={fetchBookings} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
          <FiRefreshCw /> Refresh
        </button>
      </div>

      <div className="bg-amber-50 border border-amber-200 text-amber-800 text-sm rounded-lg p-3 mb-5">
        Online payment isn't wired in yet, so every request below needs manual follow-up — call, WhatsApp, or email the customer to confirm the slot and collect payment, then update their status once paid.
      </div>

      {isLoading ? (
        <p className="text-gray-500">Loading bookings...</p>
      ) : bookings.length === 0 ? (
        <div className="bg-white p-8 rounded-2xl shadow text-center text-gray-500">No consultation requests yet.</div>
      ) : (
        <div className="overflow-x-auto bg-white rounded-xl shadow">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-100 text-gray-600 uppercase text-xs">
              <tr>
                <th className="px-4 py-3 text-left">Requested</th>
                <th className="px-4 py-3 text-left">Customer</th>
                <th className="px-4 py-3 text-left">Pet / Herd</th>
                <th className="px-4 py-3 text-left">Slot</th>
                <th className="px-4 py-3 text-left">Platform</th>
                <th className="px-4 py-3 text-left">Notes</th>
                <th className="px-4 py-3 text-left">Payment</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id} className="border-t border-gray-100 hover:bg-gray-50 align-top">
                  <td className="px-4 py-3 whitespace-nowrap text-gray-500">{new Date(b.created_at).toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-gray-800">{b.name}</div>
                    <div className="text-gray-500 flex items-center gap-1"><FiMail size={12} /> {b.email}</div>
                    <div className="text-gray-500 flex items-center gap-1"><FiPhone size={12} /> {b.phone}</div>
                  </td>
                  <td className="px-4 py-3">{b.pet_type}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{formatSlot(b)}</td>
                  <td className="px-4 py-3">{b.platform === "other" ? b.other_platform_detail : (PLATFORM_LABELS[b.platform] || b.platform)}</td>
                  <td className="px-4 py-3 max-w-xs">{b.notes}</td>
                  <td className="px-4 py-3">
                    <span className="inline-block px-2 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-700">{b.payment_status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Bookings;
