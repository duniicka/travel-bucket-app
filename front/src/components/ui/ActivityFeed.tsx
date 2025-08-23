const ActivityFeed = ({ activity, onEmptyAction }: any) => (
  <div>
    <h3 className="text-lg font-bold mb-2">Activity Feed</h3>
    {activity && activity.length > 0 ? (
      <ul className="space-y-2">
        {activity.map((item: any, idx: number) => (
          <li key={idx} className="flex items-center gap-2">
            <span>🔔</span>
            <span>{item.text}</span>
            <span className="text-xs text-gray-400">{item.time}</span>
          </li>
        ))}
      </ul>
    ) : (
      <div className="text-gray-400 mb-2">No activity yet — add your first place</div>
    )}
    <button
      className="mt-2 px-4 py-2 bg-gray-800 text-white rounded-xl"
      onClick={onEmptyAction}
    >
      Add Place
    </button>
  </div>
);
export default ActivityFeed;