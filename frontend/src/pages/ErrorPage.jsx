import { useNavigate, useLocation } from 'react-router-dom';
import { AlertTriangle, Home, RefreshCw } from 'lucide-react';

export default function ErrorPage({ error, retry }) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleRetry = () => {
    if (retry) {
      retry();
    } else {
      window.location.reload();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 flex items-center justify-center p-4">
      <div className="text-center max-w-md">
        {/* Error Icon */}
        <div className="mb-8 flex justify-center">
          <div className="relative">
            <div className="absolute inset-0 bg-red-500/20 blur-xl rounded-full"></div>
            <AlertTriangle size={64} className="text-red-400 relative" />
          </div>
        </div>

        {/* Error Message */}
        <h1 className="text-4xl font-bold text-white mb-2">Something Went Wrong</h1>
        <p className="text-2xl font-semibold text-red-400 mb-4">Server Error (500)</p>
        <p className="text-gray-300 mb-8">
          We encountered an unexpected error. Our team has been notified.
        </p>

        {/* Error Details */}
        {error && (
          <div className="bg-slate-700/50 backdrop-blur-sm border border-red-600/30 rounded-lg p-4 mb-8 text-left max-h-40 overflow-y-auto">
            <p className="text-sm text-red-300 font-mono whitespace-pre-wrap break-words">
              {error.message || error.toString()}
            </p>
            {process.env.NODE_ENV === 'development' && error.stack && (
              <details className="mt-4 text-xs text-gray-400">
                <summary className="cursor-pointer hover:text-gray-300">Stack trace</summary>
                <pre className="mt-2 whitespace-pre-wrap break-words font-mono">
                  {error.stack}
                </pre>
              </details>
            )}
          </div>
        )}

        {/* Request Info (Development Only) */}
        {process.env.NODE_ENV === 'development' && (
          <div className="bg-slate-700/30 border border-slate-600 rounded-lg p-3 mb-8 text-left text-xs text-gray-400 font-mono">
            <p>Path: {location.pathname}</p>
            <p>Timestamp: {new Date().toISOString()}</p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-4 flex-col sm:flex-row">
          <button
            onClick={handleRetry}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            <RefreshCw size={18} />
            Try Again
          </button>
          <button
            onClick={() => navigate('/')}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
          >
            <Home size={18} />
            Go Home
          </button>
        </div>

        {/* Support Info */}
        <div className="mt-12 pt-8 border-t border-slate-700">
          <p className="text-gray-400 text-sm mb-4">Need Help?</p>
          <p className="text-gray-500 text-xs mb-3">
            If the problem persists, please contact our support team.
          </p>
          <a
            href="mailto:support@vehiclemarketplace.com"
            className="text-blue-400 hover:text-blue-300 transition-colors text-sm"
          >
            Email Support
          </a>
        </div>
      </div>
    </div>
  );
}
