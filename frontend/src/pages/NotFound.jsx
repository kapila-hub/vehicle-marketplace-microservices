import { useNavigate } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 flex items-center justify-center p-4">
      <div className="text-center max-w-md">
        {/* Large 404 Text */}
        <div className="mb-8">
          <h1 className="text-9xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">
            404
          </h1>
          <div className="h-2 bg-gradient-to-r from-blue-500 to-cyan-500 rounded mt-4 mx-auto w-32"></div>
        </div>

        {/* Error Message */}
        <h2 className="text-3xl font-bold text-white mb-4">Page Not Found</h2>
        <p className="text-gray-300 mb-8 text-lg">
          Sorry, the page you're looking for doesn't exist or has been moved.
        </p>

        {/* Error Details */}
        <div className="bg-slate-700/50 backdrop-blur-sm border border-slate-600 rounded-lg p-4 mb-8 text-left">
          <p className="text-sm text-gray-400 font-mono">
            <span className="text-red-400">Error:</span> Route "{window.location.pathname}" not found
          </p>
          <p className="text-sm text-gray-500 mt-2">
            Status: 404 Not Found
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 flex-col sm:flex-row">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
          >
            <ArrowLeft size={18} />
            Go Back
          </button>
          <button
            onClick={() => navigate('/')}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white rounded-lg transition-colors"
          >
            <Home size={18} />
            Back to Home
          </button>
        </div>

        {/* Helpful Links */}
        <div className="mt-12 pt-8 border-t border-slate-700">
          <p className="text-gray-400 text-sm mb-4">Quick Navigation</p>
          <div className="flex flex-wrap gap-2 justify-center">
            <button
              onClick={() => navigate('/listings')}
              className="px-3 py-2 text-sm text-blue-400 hover:text-blue-300 transition-colors"
            >
              Browse Listings
            </button>
            <span className="text-gray-600">•</span>
            <button
              onClick={() => navigate('/search')}
              className="px-3 py-2 text-sm text-blue-400 hover:text-blue-300 transition-colors"
            >
              Search
            </button>
            <span className="text-gray-600">•</span>
            <button
              onClick={() => navigate('/my-listings')}
              className="px-3 py-2 text-sm text-blue-400 hover:text-blue-300 transition-colors"
            >
              My Listings
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
