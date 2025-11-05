const CropImage = ({previewCrop, applyCrop}) => {
  return (
    <section className="p-4">
      <p className="text-sm text-gray-600 mb-3">
        Draw a region on the image using your mouse.
      </p>
      <div className="flex flex-col gap-2">
        <button
          onClick={applyCrop}
          className="px-3 py-1.5 text-xs border border-blue-500 bg-blue-500 text-white rounded-md hover:bg-blue-600"
        >
          Apply Crop
        </button>
      </div>
    </section>
  );
};

export default CropImage;
