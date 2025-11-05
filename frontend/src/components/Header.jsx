import { IoPersonCircleOutline } from "react-icons/io5";

const Header = ({
  isLoggedIn,
  setIsLoggedIn,
  isSubscribed,
  setIsSubscribed,
}) => {
  const handleAuthToggle = () => {
    setIsLoggedIn((prev) => !prev);
    if (isLoggedIn) setIsSubscribed(false); // reset subscription on logout
  };

  const handleSubscription = () => {
    setIsSubscribed((prev) => !prev);
  };

  return (
    <header className="flex justify-between items-center px-6 py-4 bg-white shadow-sm border-b border-gray-200">
      {/* Left - App name */}
      <h1 className="text-2xl font-bold text-gray-800 tracking-tight">
        Photo <span className="text-blue-500">Studio</span>
      </h1>

      {/* Right - Profile + Buttons */}
      <div className="flex items-center gap-4">
        {/* Profile Info */}
        <div className="flex items-center gap-2">
          <IoPersonCircleOutline className="w-7 h-7 text-gray-600" />
          <span className="text-sm text-gray-700 font-medium">
            {isLoggedIn ? "Welcome, User" : "Guest"}
          </span>
        </div>

        {/* Show subscription button only if logged in */}
        {isLoggedIn && (
          <button
            onClick={handleSubscription}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition ${
              isSubscribed
                ? "bg-green-500 text-white hover:bg-green-600"
                : "bg-yellow-400 text-gray-900 hover:bg-yellow-500"
            }`}
          >
            {isSubscribed ? "Subscribed ✓" : "Subscribe 🔔"}
          </button>
        )}

        {/* Login / Logout button */}
        <button
          onClick={handleAuthToggle}
          className={`px-4 py-1.5 rounded-lg text-sm font-medium transition ${
            isLoggedIn
              ? "bg-red-500 text-white hover:bg-red-600"
              : "bg-blue-500 text-white hover:bg-blue-600"
          }`}
        >
          {isLoggedIn ? "Logout" : "Login"}
        </button>
      </div>
    </header>
  );
};

export default Header;
