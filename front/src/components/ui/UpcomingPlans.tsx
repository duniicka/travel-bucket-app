const UpcomingPlans = ({ plans, onViewCalendar }: any) => (
  <div>
    <h3 className="text-lg font-bold mb-2">Upcoming Plans</h3>
    {plans && plans.length > 0 ? (
      <ul className="space-y-2">
        {plans.slice(0, 5).map((plan: any, idx: number) => (
          <li key={idx} className="flex flex-col border-b pb-2">
            <span className="font-semibold">{plan.place}</span>
            <span className="text-xs text-gray-500">{plan.date}</span>
            <span className="text-xs text-gray-400">{plan.status}</span>
          </li>
        ))}
      </ul>
    ) : (
      <div className="text-gray-400 mb-2">No upcoming plans</div>
    )}
    <button
      className="mt-2 px-4 py-2 bg-gray-800 text-white rounded-xl"
      onClick={onViewCalendar}
    >
      View Calendar
    </button>
  </div>
);
export default UpcomingPlans;