import React, { useState } from "react";
import CropImage from "./CropImage";
import TransformPanel from "./TransformPanel";
import Adjustments from "./Adjustments";
import Filters from "./Filters";

export default function LeftPanel({
  applyCrop,
  applyTransform,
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
  schedulePreview,
  handleApply,
  filterType,
  setFilterType,
  filterIntensity,
  setFilterIntensity,
  isLoggedIn,
  isSubscribed,
}) {
  const [openSection, setOpenSection] = useState(null);

  const toggleSection = (section) => {
    setOpenSection(openSection === section ? null : section);
  };

  return (
    <aside className="w-80 bg-white border-r border-gray-200 flex flex-col justify-between overflow-y-auto shadow-sm rounded-xl">
      {/* Scrollable content (top part) */}
      <div className="p-4 flex flex-col gap-3">
        {/* Transform */}
        <div className="border rounded-lg overflow-hidden shadow-sm">
          <button
            onClick={() => toggleSection("transform")}
            className="w-full flex justify-between items-center px-4 py-2 font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors"
          >
            <span>Transform</span>
            <span>{openSection === "transform" ? "▲" : "▼"}</span>
          </button>
          {openSection === "transform" && (
            <div className="p-3 border-t bg-white">
              <TransformPanel applyTransform={applyTransform} />
            </div>
          )}
        </div>

        {/* Adjustments */}
        <div className="border rounded-lg overflow-hidden shadow-sm">
          <button
            onClick={() => toggleSection("adjustments")}
            className="w-full flex justify-between items-center px-4 py-2 font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors"
          >
            <span>Adjustments</span>
            <span>{openSection === "adjustments" ? "▲" : "▼"}</span>
          </button>
          {openSection === "adjustments" && (
            <div className="p-3 border-t bg-white">
              <Adjustments
                brightness={brightness}
                setBrightness={setBrightness}
                contrast={contrast}
                setContrast={setContrast}
                blur={blur}
                setBlur={setBlur}
                temperature={temperature}
                setTemperature={setTemperature}
                edge={edge}
                setEdge={setEdge}
                grayscale={grayscale}
                setGrayscale={setGrayscale}
                schedulePreview={schedulePreview}
                handleApply={handleApply}
                isLoggedIn={isLoggedIn}
              />
            </div>
          )}
        </div>

        {/* Filters */}
        <div className="border rounded-lg overflow-hidden shadow-sm">
          <button
            onClick={() => toggleSection("filters")}
            className="w-full flex justify-between items-center px-4 py-2 font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors"
          >
            <span>Filters</span>
            <span>{openSection === "filters" ? "▲" : "▼"}</span>
          </button>
          {openSection === "filters" && (
            <div className="p-3 border-t bg-white">
              <Filters
                filterType={filterType}
                setFilterType={setFilterType}
                filterIntensity={filterIntensity}
                setFilterIntensity={setFilterIntensity}
                handleApply={handleApply}
                isLoggedIn={isLoggedIn}
                isSubscribed={isSubscribed}
              />
            </div>
          )}
        </div>
      </div>

      {/* Fixed Crop Section at Bottom */}
      <div className="border-t border-gray-200 bg-gray-50 p-4">
        <CropImage applyCrop={applyCrop} />
      </div>
    </aside>
  );
}
