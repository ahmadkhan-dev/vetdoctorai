import { motion } from "framer-motion";

const iconMap = {
  error: {
    color: "text-red-500",
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    ),
  },
  success: {
    color: "text-green-500",
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M5 13l4 4L19 7"
      />
    ),
  },
};

const MessageBox = ({ type = "error", message, onRetry, onClose }) => {
  const { color, icon } = iconMap[type] || iconMap.error;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`max-w-md mx-auto p-6 ${
        type === "success" ? "bg-green-50" : "bg-red-50"
      } rounded-lg shadow-sm text-center`}
    >
      <div className="flex justify-center mb-4">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className={`h-10 w-10 ${color}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          {icon}
        </svg>
      </div>

      <h3
        className={`text-lg font-medium ${
          type === "success" ? "text-green-800" : "text-red-800"
        } mb-2`}
      >
        {type === "success" ? "Success" : "Error Occurred"}
      </h3>

      <p
        className={`mb-4 ${
          type === "success" ? "text-green-700" : "text-red-600"
        }`}
      >
        {message}
      </p>

      {(onRetry || onClose) && (
        <div className="flex justify-center gap-4">
          {onRetry && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onRetry}
              className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors text-sm font-medium"
            >
              Try Again
            </motion.button>
          )}
          {onClose && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onClose}
              className={`px-4 py-2 ${
                type === "success"
                  ? "bg-green-600 hover:bg-green-700"
                  : "bg-gray-400 hover:bg-gray-500"
              } text-white rounded-md transition-colors text-sm font-medium`}
            >
              Close
            </motion.button>
          )}
        </div>
      )}
    </motion.div>
  );
};

export default MessageBox;
