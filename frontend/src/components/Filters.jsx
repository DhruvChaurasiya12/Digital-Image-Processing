import { useState } from "react";

const Filters = ({
  filterType,
  setFilterType,
  filterIntensity,
  setFilterIntensity,
  handleApply,
  isLoggedIn,
  isSubscribed,
}) => {
  const [showLoginPopup, setShowLoginPopup] = useState(false);

  const handleProtectedApply = () => {
    if (!isSubscribed) {
      setShowLoginPopup(true);
      return;
    }
    handleApply();
  };

  return (
    <section className="p-4 relative">
      <label>Filter Type</label>
      <select
        value={filterType}
        onChange={(e) => setFilterType(e.target.value)}
        className="w-full border border-gray-300 rounded-md px-2 py-1 text-sm"
      >
        <option value="">(none)</option>
        <option value="negative">Negative</option>
        <option value="vintage">Vintage</option>

        {/* --- Advanced Effects --- */}
        <option value="warm">Warm Tone</option>
        <option value="cool">Cool Tone</option>
        <option value="sharpen">Sharpen</option>
        <option value="emboss">Emboss</option>
        <option value="pixelate">Pixelate</option>
        <option value="tint">Tint</option>
      </select>

      <label>Intensity: {filterIntensity}%</label>
      <input
        type="range"
        min="0"
        max="100"
        value={filterIntensity}
        onChange={(e) => setFilterIntensity(Number(e.target.value))}
        className="w-full accent-blue-500"
      />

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
            <h4 className="text-lg font-semibold mb-2">Subscription Required</h4>
            <p className="text-sm text-gray-600 mb-4">
              Please subscribe to use this feature.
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

export default Filters;
