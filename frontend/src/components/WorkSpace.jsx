import React from "react";

const WorkSpace = ({
  original,
  compare,
  preview,
  loading,
  canvasRef,
  onMouseDown,
  onMouseMove,
  onMouseUp,
}) => {
  return (
    <section className="flex-1 bg-gray-50 flex items-center justify-center relative p-6 rounded-xl">
      {/* Empty state */}
      {!original && (
        <div className="text-gray-500 text-lg font-medium text-center">
          Upload an image to start editing
        </div>
      )}

      {/* Canvas + Compare Section */}
      {original && (
        <div className="relative flex justify-center items-center">
          {/* Canvas stays mounted always */}
          <div className="p-4 bg-white border border-gray-200 rounded-xl shadow-md">
            <canvas
              ref={canvasRef}
              onMouseDown={onMouseDown}
              onMouseMove={onMouseMove}
              onMouseUp={onMouseUp}
              className={`block max-w-full max-h-[80vh] object-contain rounded-lg ${
                compare ? "hidden" : "block"
              }`}
              style={{ width: "100%", height: "auto" }}
            />
          </div>

          {/* Compare view */}
          {compare && preview && (
            <div className="absolute inset-0 flex gap-10 justify-center items-center bg-gray-50 rounded-xl">
              {/* Original */}
              <div className="flex flex-col items-center gap-2">
                <div className="text-sm font-medium text-gray-600">
                  Original
                </div>
                <img
                  src={original}
                  alt="original"
                  className="border border-gray-300 rounded-xl shadow-md bg-white object-contain max-w-[450px] max-h-[350px]"
                />
              </div>

            </div>
          )}

          {/* Loading overlay */}
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/70 text-gray-700 font-semibold text-lg rounded-xl backdrop-blur-sm">
              Processing...
            </div>
          )}
        </div>
      )}
    </section>
  );
};

export default WorkSpace;
