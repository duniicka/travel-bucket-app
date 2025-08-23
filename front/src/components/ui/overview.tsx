import { useNavigate } from "react-router-dom";
import { PieChart, BarChart } from "./Charts";
import MiniMap from "./MiniMap";
import ActivityFeed from "./ActivityFeed";
import MediaStrip from "./MediaStrip";
import UpcomingPlans from "./UpcomingPlans";

const Overview = ({
  kpi = {},
  statusData = [],
  monthlyData = [],
  mapData = [],
  activity = [],
  media = [],
  upcoming = [],
  loading,
  error,
}: any) => {
  const navigate = useNavigate();
  const safeKpi = {
    totalItems: kpi.totalItems ?? 0,
    completedItems: kpi.completedItems ?? 0,
    completedPercent: kpi.completedPercent ?? 0,
    uniqueCountries: kpi.uniqueCountries ?? 0,
    monthPlans: kpi.monthPlans ?? 0,
  };

  const quickActions = [
    {
      label: "Add New Place",
      icon: "➕",
      onClick: () => navigate("/create-list"),
    },
    {
      label: "Upload Photo",
      icon: "🖼️",
      onClick: () => navigate("/gallery"),
    },
    {
      label: "Add Journal",
      icon: "📓",
      onClick: () => navigate("/journals/create"),
    },
    {
      label: "Share with Friend",
      icon: "🤝",
      onClick: () => navigate("/share"),
    },
  ];

  const kpiCards = [
    {
      title: "Total Bucket Items",
      value: safeKpi.totalItems,
      subtitle: "How many places you've added",
      onClick: () => navigate("/lists"),
    },
    {
      title: "Completed",
      value: `${safeKpi.completedItems} (${safeKpi.completedPercent}%)`,
      subtitle: "Compared to total list",
      onClick: () => navigate("/lists?status=completed"),
    },
    {
      title: "Visited Countries/Cities",
      value: safeKpi.uniqueCountries,
      subtitle: "Unique country count",
      onClick: () => navigate("/map"),
    },
    {
      title: "Plans This Month",
      value: safeKpi.monthPlans,
      subtitle: "Active plans in calendar",
      onClick: () => navigate("/calendar"),
    },
  ];

  if (loading) {
    return (
      <div className="animate-pulse space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 bg-gray-200 rounded-xl" />
          ))}
        </div>
        <div className="h-16 bg-gray-200 rounded-xl" />
        <div className="h-64 bg-gray-200 rounded-xl" />
      </div>
    );
  }
  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-red-700 flex flex-col items-center">
        <span>Error occurred. Please try again.</span>
        <button
          className="mt-4 px-4 py-2 bg-gray-800 text-white rounded-xl"
          onClick={() => window.location.reload()}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpiCards.map((card, idx) => (
          <button
            key={idx}
            onClick={card.onClick}
            className="bg-white rounded-xl shadow hover:shadow-lg border border-gray-200 p-6 flex flex-col items-center transition-all duration-150 cursor-pointer focus:outline-none focus:ring-2 focus:ring-gray-400"
          >
            <span className="text-xs text-gray-500 mb-1">{card.title}</span>
            <span className="text-2xl font-bold text-gray-800">{card.value}</span>
            <span className="text-xs text-gray-400 mt-2">{card.subtitle}</span>
          </button>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-4 justify-center mt-2">
        {quickActions.map((action, idx) => (
          <button
            key={idx}
            onClick={action.onClick}
            className="flex items-center gap-2 px-6 py-3 bg-gray-800 text-white rounded-xl font-semibold shadow hover:bg-gray-700 transition-all duration-150"
          >
            <span>{action.icon}</span>
            {action.label}
          </button>
        ))}
      </div>

      {/* Status Donut Chart & Bar Chart */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow border border-gray-200 p-6 flex flex-col items-center">
          <PieChart
            data={statusData}
            onSliceClick={(status: string) => navigate(`/lists?status=${status}`)}
          />
        </div>
        <div className="bg-white rounded-xl shadow border border-gray-200 p-6 flex flex-col items-center">
          <BarChart data={monthlyData} />
        </div>
      </div>

      {/* Mini Map & Activity Feed */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow border border-gray-200 p-6">
          <MiniMap
            mapData={mapData}
            onMarkerClick={(placeId: string) => navigate(`/lists/${placeId}`)}
            onViewFullMap={() => navigate("/map")}
          />
        </div>
        <div className="bg-white rounded-xl shadow border border-gray-200 p-6">
          <ActivityFeed
            activity={activity}
            onEmptyAction={() => navigate("/create-list")}
          />
        </div>
      </div>

      {/* Media Strip & Upcoming Plans */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow border border-gray-200 p-6">
          <MediaStrip
            media={media}
            onUpload={() => navigate("/gallery")}
            onViewAll={() => navigate("/gallery")}
          />
        </div>
        <div className="bg-white rounded-xl shadow border border-gray-200 p-6">
          <UpcomingPlans
            plans={upcoming}
            onViewCalendar={() => navigate("/calendar")}
          />
        </div>
      </div>
    </div>
  );
};

export default Overview;