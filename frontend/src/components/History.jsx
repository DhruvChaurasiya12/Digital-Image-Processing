const History = ({ undo, history, redo, redoStack }) => {
  return (
    <div className="flex gap-2 w-full">
      <button
        onClick={undo}
        disabled={history.length <= 1}
        className="px-3 py-1 border border-gray-300 rounded-md hover:bg-gray-100 disabled:opacity-50 w-full"
      >
        Undo
      </button>
      <button
        onClick={redo}
        disabled={redoStack.length === 0}
        className="px-3 py-1 border border-gray-300 rounded-md hover:bg-gray-100 disabled:opacity-50 w-full"
      >
        Redo
      </button>
    </div>
  );
};

export default History;
