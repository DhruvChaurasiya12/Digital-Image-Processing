const TransformPanel = ({ applyTransform }) => {
  return (
      <div className="rounded-xl p-4 grid grid-cols-2 gap-2">
        <button
          onClick={() => applyTransform("rotate_90")}
          className="px-3 py-2 text-sm font-medium rounded-lg border border-gray-300 hover:bg-gray-100 transition"
        >
          Rotate 90°
        </button>
        <button
          onClick={() => applyTransform("rotate_180")}
          className="px-3 py-2 text-sm font-medium rounded-lg border border-gray-300 hover:bg-gray-100 transition"
        >
          Rotate 180°
        </button>
        <button
          onClick={() => applyTransform("flip_h")}
          className="px-3 py-2 text-sm font-medium rounded-lg border border-gray-300 hover:bg-gray-100 transition"
        >
          Flip Horizontal
        </button>
        <button
          onClick={() => applyTransform("flip_v")}
          className="px-3 py-2 text-sm font-medium rounded-lg border border-gray-300 hover:bg-gray-100 transition"
        >
          Flip Vertical
        </button>
      </div>
  );
};

export default TransformPanel;
