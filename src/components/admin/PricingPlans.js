import React, { useState, useEffect } from "react";
import { getPlans, putPlan } from "../../utils/api";

const PricingPlans = () => {
  const [plans, setPlans] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updateStatus, setUpdateStatus] = useState({});

  // GET: Fetch plans from backend
  const fetchPlans = async () => {
    setIsLoading(true);
    try {
      const response = await getPlans();
      setPlans(Array.isArray(response?.data) ? response.data : []);
    } catch (error) {
      console.error("Error fetching plans:", error);
      setPlans([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdate = async (plan, index) => {
    try {
      setUpdateStatus({ [index]: "loading" });
      await putPlan(plan.id, {
        name: plan.name,
        price: plan.price,
        limit_count: plan.limit_count,
        clicks: plan.clicks,
      });

      setUpdateStatus({ [index]: "success" });
      setTimeout(() => setUpdateStatus({}), 3000); // Clear status after 3 seconds
      fetchPlans(); // Refresh after update
    } catch (error) {
      console.error("Error updating plan:", error);
      const message =
        error.response?.data?.error || "Error connecting to server.";
      setUpdateStatus({ [index]: `error: ${message}` });
    }
  };

  // Update form state on input change
  const handleChange = (index, field, value) => {
    const updatedPlans = [...plans];
    updatedPlans[index][field] = value;
    setPlans(updatedPlans);
  };

  // Load plans on component mount
  useEffect(() => {
    fetchPlans();
  }, []);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Pricing Plans</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {plans.map((plan, index) => (
          <div
            key={plan.id}
            className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-200 hover:shadow-lg transition-shadow"
          >
            <div className="p-6">
              <input
                type="text"
                value={plan.name}
                onChange={(e) => handleChange(index, "name", e.target.value)}
                className="w-full text-xl font-bold mb-4 px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              />

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Price ($)
                  </label>
                  <input
                    type="number"
                    value={plan.price}
                    onChange={(e) =>
                      handleChange(index, "price", e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Limit
                  </label>
                  <input
                    type="number"
                    value={plan.limit_count}
                    onChange={(e) =>
                      handleChange(index, "limit_count", e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Clicks
                  </label>
                  <input
                    type="number"
                    value={plan.clicks}
                    onChange={(e) =>
                      handleChange(index, "clicks", e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <button
                onClick={() => handleUpdate(plan, index)}
                disabled={updateStatus[index] === "loading"}
                className={`w-full mt-6 py-2 px-4 rounded-md text-white font-medium transition-colors ${
                  updateStatus[index] === "loading"
                    ? "bg-blue-400"
                    : updateStatus[index] === "success"
                    ? "bg-green-500"
                    : updateStatus[index]?.startsWith("error")
                    ? "bg-red-500"
                    : "bg-blue-600 hover:bg-blue-700"
                }`}
              >
                {updateStatus[index] === "loading" ? (
                  <span className="flex items-center justify-center">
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
                    Updating...
                  </span>
                ) : updateStatus[index] === "success" ? (
                  "✓ Updated Successfully"
                ) : updateStatus[index]?.startsWith("error") ? (
                  "✗ Update Failed"
                ) : (
                  "Update Plan"
                )}
              </button>

              {updateStatus[index]?.startsWith("error") && (
                <p className="mt-2 text-sm text-red-600">
                  {updateStatus[index].replace("error: ", "")}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PricingPlans;
