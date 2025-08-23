export const PieChart = ({ data, onSliceClick }: any) => (
  <div className="flex flex-col items-center">
    <div className="text-gray-400">[Donut Chart Placeholder]</div>
    <button
      className="mt-2 px-4 py-2 bg-gray-800 text-white rounded-xl"
      onClick={() => onSliceClick && onSliceClick("completed")}
    >
      Activate Status Filter
    </button>
  </div>
);

export const BarChart = ({ data }: any) => (
  <div className="flex flex-col items-center">
    <div className="text-gray-400">[Bar Chart Placeholder]</div>
  </div>
);