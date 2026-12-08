import React, { useEffect, useState } from "react";
import {
  FiCreditCard,
  FiDollarSign,
  FiSave,
  FiToggleLeft,
  FiToggleRight,
} from "react-icons/fi";
import { getPaymentMethods, updatePaymentMethod } from "../../utils/api";

const Payments = () => {
  const [methods, setMethods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchMethods();
  }, []);

  const fetchMethods = async () => {
    try {
      const res = await getPaymentMethods();
      setMethods(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      console.error("Error fetching payment methods:", err);
      setMethods([]);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (id, key, value) => {
    setMethods((prev) =>
      prev.map((method) =>
        method.id === id
          ? {
              ...method,
              config: { ...method.config, [key]: value },
            }
          : method
      )
    );
  };

  const toggleStatus = (id) => {
    setMethods((prev) =>
      prev.map((method) =>
        method.id === id
          ? {
              ...method,
              status: method.status === "enabled" ? "disabled" : "enabled",
            }
          : method
      )
    );
  };

  const handleSave = async (method) => {
    try {
      setSaving(true);
      await updatePaymentMethod(method.id, {
        config: method.config,
        status: method.status,
      });
      alert("Payment method updated successfully!");
    } catch (err) {
      console.error("Update failed", err);
      alert("Failed to update payment method.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center">
          <FiDollarSign className="mr-2" /> Payment Methods
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {methods.map((method) => (
          <div
            key={method.id}
            className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-200"
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-800 flex items-center">
                  <FiCreditCard className="mr-2" /> {method.name}
                </h2>
                <button
                  onClick={() => toggleStatus(method.id)}
                  className={`flex items-center text-sm font-medium ${
                    method.status === "enabled"
                      ? "text-green-600"
                      : "text-gray-500"
                  }`}
                >
                  {method.status === "enabled" ? (
                    <FiToggleRight className="mr-1 text-2xl" />
                  ) : (
                    <FiToggleLeft className="mr-1 text-2xl" />
                  )}
                  {method.status === "enabled" ? "Enabled" : "Disabled"}
                </button>
              </div>

              <div className="space-y-4">
                {Object.entries(method.config).map(([key, value]) => (
                  <div key={key}>
                    <label className="block text-sm font-medium text-gray-700 mb-1 capitalize">
                      {key.replace(/_/g, " ")}
                    </label>
                    <input
                      type={
                        key.toLowerCase().includes("key") ? "password" : "text"
                      }
                      value={value}
                      onChange={(e) =>
                        handleInputChange(method.id, key, e.target.value)
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder={`Enter ${key.replace(/_/g, " ")}`}
                    />
                  </div>
                ))}
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => handleSave(method)}
                  disabled={saving}
                  className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <svg
                        className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      Saving...
                    </>
                  ) : (
                    <>
                      <FiSave className="mr-2" /> Save Changes
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Payments;
