import React, { useState } from "react";
import { FiX, FiSave, FiLoader, FiCheckCircle, FiAlertCircle } from "react-icons/fi";
import { updateAdminSubscription } from "../../utils/api";

const STATUS_OPTIONS = ["active", "pending", "expired", "cancelled"];

const toDateInputValue = (d) => (d ? new Date(d).toISOString().slice(0, 10) : "");

const SubscriptionDetails = ({ subscription, onClose, onUpdated }) => {
  const [status, setStatus] = useState(subscription.status);
  const [credits, setCredits] = useState(subscription.credits_remaining ?? 0);
  const [isTrial, setIsTrial] = useState(!!subscription.is_trial);
  const [periodEnd, setPeriodEnd] = useState(toDateInputValue(subscription.current_period_end));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const dirty =
    status !== subscription.status ||
    Number(credits) !== Number(subscription.credits_remaining ?? 0) ||
    isTrial !== !!subscription.is_trial ||
    periodEnd !== toDateInputValue(subscription.current_period_end);

  const handleUpdate = async () => {
    setSaving(true);
    setError("");
    setSuccess(false);
    try {
      const res = await updateAdminSubscription(subscription.id, {
        status,
        credits_remaining: Number(credits),
        is_trial: isTrial,
        current_period_end: periodEnd || null,
      });
      setSuccess(true);
      onUpdated?.(res.data.subscription);
    } catch (err) {
      console.error("Failed to update subscription:", err);
      setError(err?.response?.data?.error || "Could not update subscription. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-start">
        <div className="min-w-0">
          <h3 className="text-lg font-bold text-gray-900">Edit Subscription</h3>
          <p className="mt-1 text-sm text-gray-500 truncate">
            {subscription.user_name} &middot; {subscription.user_email}
          </p>
        </div>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 shrink-0 ml-4">
          <FiX className="h-5 w-5" />
        </button>
      </div>

      <div className="px-6 py-5 space-y-5 max-h-[70vh] overflow-y-auto">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <div className="text-gray-500">Plan</div>
            <div className="font-semibold text-gray-900">{subscription.plan_name}</div>
          </div>
          <div>
            <div className="text-gray-500">Price</div>
            <div className="font-semibold text-gray-900">
              ${subscription.price_usd} {subscription.is_recurring ? "/month" : "one-time"}
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-[#6c63ff] focus:border-transparent"
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s[0].toUpperCase() + s.slice(1)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Credits Remaining</label>
          <input
            type="number"
            min="0"
            value={credits}
            onChange={(e) => setCredits(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#6c63ff] focus:border-transparent"
          />
          <p className="text-xs text-gray-400 mt-1">
            Plan grants {subscription.plan_credits} credits. This sets the user's live usable balance.
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Current Period End</label>
          <input
            type="date"
            value={periodEnd}
            onChange={(e) => setPeriodEnd(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#6c63ff] focus:border-transparent"
          />
        </div>

        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input
            type="checkbox"
            checked={isTrial}
            onChange={(e) => setIsTrial(e.target.checked)}
            className="rounded border-gray-300 text-[#6c63ff] focus:ring-[#6c63ff]"
          />
          Trial subscription
        </label>

        {error && (
          <div className="flex items-start gap-2 text-sm text-red-700 bg-red-50 ring-1 ring-red-200 rounded-lg px-3 py-2">
            <FiAlertCircle className="mt-0.5 shrink-0" /> <span>{error}</span>
          </div>
        )}
        {success && (
          <div className="flex items-start gap-2 text-sm text-emerald-700 bg-emerald-50 ring-1 ring-emerald-200 rounded-lg px-3 py-2">
            <FiCheckCircle className="mt-0.5 shrink-0" />
            <span>Updated &mdash; confirmation emails sent to the user and the team.</span>
          </div>
        )}
      </div>

      <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
        <button
          onClick={onClose}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          Close
        </button>
        <button
          onClick={handleUpdate}
          disabled={saving || !dirty}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white rounded-lg shadow bg-gradient-to-r from-[#6c63ff] to-[#8b7cff] hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving ? (
            <>
              <FiLoader className="animate-spin" /> Updating...
            </>
          ) : (
            <>
              <FiSave /> Update
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default SubscriptionDetails;
