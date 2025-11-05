import React, { useState } from "react";

const Adjustments = ({
  brightness,
  setBrightness,
  contrast,
  setContrast,
  blur,
  setBlur,
  temperature,
  setTemperature,
  edge,
  setEdge,
  grayscale,
  setGrayscale,
  handleApply,
  isLoggedIn,
}) => {
  const [activeParam, setActiveParam] = useState("brightness");
  const [showLoginPopup, setShowLoginPopup] = useState(false);

  const handleProtectedApply = () => {
    if (!isLoggedIn) {
      setShowLoginPopup(true);
      return;
    }
    handleApply();
  };

  const paramMap = {
    brightness: { value: brightness, set: setBrightness, min: 0.2, max: 2, step: 0.01 },
    contrast: { value: contrast, set: setContrast, min: 0.2, max: 2, step: 0.01 },
    blur: { value: blur, set: setBlur, min: 0, max: 20, step: 1 },
    temperature: { value: temperature, set: setTemperature, min: 2000, max: 7500, step: 100 },
    edge: { value: edge, set: setEdge, min: 0, max: 100, step: 1 },
    grayscale: { value: grayscale, set: setGrayscale, min: 0, max: 100, step: 1 },
  };

  const { value, set, min, max, step } = paramMap[activeParam];

  return (
    <section className="rounded-2xl p-4 relative">
      {/* Parameter buttons */}
      
      <div className="grid grid-cols-2 gap-2 mb-3">
        {Object.keys(paramMap).map((key) => (
          <button
            key={key}
            onClick={() => setActiveParam(key)}
            className={`px-3 py-2 text-xs rounded-md border transition ${
              activeParam === key
                ? "bg-blue-500 text-white border-blue-500"
                : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
            }`}
          >
            {key.charAt(0).toUpperCase() + key.slice(1)}
          </button>
        ))}
      </div>

      {/* Range input */}
      <div className="mb-3">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => set(Number(e.target.value))}
          className="w-full accent-blue-500"
        />
      </div>

      {/* Apply button */}
      <div className="mt-3 w-full">
        <button
          onClick={handleProtectedApply}
          className="px-3 py-1.5 text-xs border border-blue-500 bg-blue-500 text-white rounded-md hover:bg-blue-600 w-full"
        >
          Apply
        </button>
      </div>

      {/* Login popup modal */}
      {showLoginPopup && (
        <div className="fixed inset-0 z-50 flex justify-center items-center bg-opacity-40">
          <div className="bg-white p-6 rounded-lg shadow-lg w-80 text-center">
            <h4 className="text-lg font-semibold mb-2">Login Required</h4>
            <p className="text-sm text-gray-600 mb-4">
              Please log in to use this feature.
            </p>
            <button
              onClick={() => setShowLoginPopup(false)}
              className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
            >
              OK
            </button>
          </div>
        </div>
      )}
    </section>
  );
};

export default Adjustments;
