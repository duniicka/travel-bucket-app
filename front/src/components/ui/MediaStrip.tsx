const MediaStrip = ({ media, onUpload, onViewAll }: any) => (
  <div>
    <h3 className="text-lg font-bold mb-2">Latest Photos</h3>
    {media && media.length > 0 ? (
      <div className="flex gap-2">
        {media.slice(0, 8).map((img: any, idx: number) => (
          <img
            key={idx}
            src={img.url}
            alt="media"
            className="w-20 h-20 object-cover rounded-lg"
          />
        ))}
        <button
          className="ml-2 px-3 py-1 bg-gray-800 text-white rounded-xl"
          onClick={onViewAll}
        >
          View All
        </button>
      </div>
    ) : (
      <div>
        <div className="text-gray-400 mb-2">No photos yet</div>
        <button
          className="px-4 py-2 bg-gray-800 text-white rounded-xl"
          onClick={onUpload}
        >
          Upload Photo
        </button>
      </div>
    )}
  </div>
);
export default MediaStrip;