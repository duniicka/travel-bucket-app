import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-white px-0 py-8">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full max-w-md p-8 bg-gray-50 rounded-xl shadow-lg border border-gray-200 text-center"
      >
        <motion.h1
          animate={{ rotate: [ -5, 5, -5, 5, 0 ] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#2563eb] via-blue-500 to-cyan-500 mb-4"
        >
          404
        </motion.h1>
        <h2 className="text-2xl font-extrabold text-gray-800 mb-2">
          Page Not Found
        </h2>
        <p className="text-gray-600 mb-6">
          Oops! The page you are looking for does not exist or has been moved.
        </p>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate("/")}
          className="bg-gray-800 text-white py-2 rounded-xl font-semibold transition w-full hover:bg-gray-700"
        >
          Back to Home
        </motion.button>
      </motion.div>
    </div>
  );
};

export default NotFound;