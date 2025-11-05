import History from "./History.jsx";

const RightPanel = ({
  handleUpload,
  changeImage,
  download,
  setCompare,
  compare,
  original,
  undo,
  history,
  redo,
  redoStack,
}) => {
  return (
    <div className="flex flex-col justify-between h-full p-4 bg-gray-50 rounded-xl shadow-md">
      {/* Top Section - Upload + Controls */}
      <div className="flex flex-col gap-4">
        <input
          type="file"
          accept="image/*"
          onChange={handleUpload}
          className="border border-gray-300 rounded-lg bg-white px-3 py-2 text-sm text-gray-700 cursor-pointer hover:bg-gray-100 w-full"
        />

        <button
          onClick={changeImage}
          disabled={!original}
          className="px-4 py-2 rounded-lg text-sm font-medium border border-gray-300 bg-white hover:bg-gray-100 disabled:opacity-50 transition w-full"
        >
          Change
        </button>

        <History
          undo={undo}
          history={history}
          redo={redo}
          redoStack={redoStack}
        />

        <button
          onClick={() => setCompare((c) => !c)}
          disabled={!original}
          className="px-4 py-2 rounded-lg text-sm font-medium border border-gray-300 bg-white hover:bg-gray-100 disabled:opacity-50 transition w-full"
        >
          {compare ? "Hide Compare" : "Compare"}
        </button>
      </div>

      {/* Bottom Section - Download */}
      <div className="mt-6">
        <button
          onClick={download}
          disabled={!original}
          className="px-4 py-2 rounded-lg text-sm font-medium border border-gray-300 bg-blue-500 text-white hover:bg-blue-600 disabled:opacity-50 transition w-full shadow-sm"
        >
          Download
        </button>
      </div>
    </div>
  );
};

export default RightPanel;
