import { Link, Settings, Shield, User } from "lucide-react";

const Navigation = ({ activeTab, setActiveTab }: any) => {
  return (
    <div className="flex gap-1 mb-8">
      <button
        onClick={() => setActiveTab("overview")}
        className={`flex items-center gap-2 px-6 py-3 rounded-lg ${
          activeTab === "overview"
            ? "bg-gray-800 text-white"
            : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
        }`}
      >
        <User size={16} />
        Overview
      </button>
      <button
        onClick={() => setActiveTab("settings")}
        className={`flex items-center gap-2 px-6 py-3 rounded-lg ${
          activeTab === "settings"
            ? "bg-gray-800 text-white"
            : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
        }`}
      >
        <Settings size={16} />
        Settings
      </button>
      <button
        onClick={() => setActiveTab("privacy")}
        className={`flex items-center gap-2 px-6 py-3 rounded-lg ${
          activeTab === "privacy"
            ? "bg-gray-800 text-white"
            : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
        }`}
      >
        <Shield size={16} />
        Privacy
      </button>
      <button
        onClick={() => setActiveTab("account")}
        className={`flex items-center gap-2 px-6 py-3 rounded-lg ${
          activeTab === "account"
            ? "bg-gray-800 text-white"
            : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
        }`}
      >
        <Link size={16} />
        Account
      </button>
    </div>
  );
};

export default Navigation;