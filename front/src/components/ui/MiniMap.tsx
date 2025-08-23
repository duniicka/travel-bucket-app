const MiniMap = ({ mapData, onMarkerClick, onViewFullMap }: any) => (
  <div className="flex flex-col items-center justify-center h-40">
    <div className="text-gray-400">[Mini Map Placeholder]</div>
    <button
      className="mt-2 px-4 py-2 bg-gray-800 text-white rounded-xl"
      onClick={onViewFullMap}
    >
      View Full Map
    </button>
  </div>
);
export default MiniMap;