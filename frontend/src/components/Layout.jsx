import { Outlet } from 'react-router-dom';
import { Link } from 'react-router-dom';
import Navbar from './Navbar';
import { Car, Github, Shield, Zap } from 'lucide-react';

const Layout = () => {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="bg-gray-900 text-gray-400 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Brand */}
            <div className="md:col-span-2">
              <div className="flex items-center space-x-2.5 mb-4">
                <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center">
                  <Car className="w-5 h-5 text-white" />
                </div>
                <span className="text-lg font-bold text-white">AutoVault</span>
              </div>
              <p className="text-sm text-gray-500 max-w-md leading-relaxed">
                A modern vehicle marketplace built with microservices architecture. 
                Powered by .NET 8, React, PostgreSQL, and Redis for blazing-fast performance.
              </p>
              <div className="flex items-center space-x-4 mt-4">
                <span className="inline-flex items-center text-xs text-gray-500">
                  <Shield className="w-3.5 h-3.5 mr-1" />
                  Secure
                </span>
                <span className="inline-flex items-center text-xs text-gray-500">
                  <Zap className="w-3.5 h-3.5 mr-1" />
                  Fast
                </span>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">Quick Links</h3>
              <ul className="space-y-2">
                <li><Link to="/" className="text-sm hover:text-white transition-colors">Browse Vehicles</Link></li>
                <li><Link to="/create-listing" className="text-sm hover:text-white transition-colors">Sell Your Car</Link></li>
                <li><Link to="/login" className="text-sm hover:text-white transition-colors">Sign In</Link></li>
                <li><Link to="/register" className="text-sm hover:text-white transition-colors">Create Account</Link></li>
              </ul>
            </div>

            {/* Tech Stack */}
            <div>
              <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">Tech Stack</h3>
              <ul className="space-y-2 text-sm">
                <li>.NET 8 Microservices</li>
                <li>React 18 + Tailwind CSS</li>
                <li>PostgreSQL + Redis</li>
                <li>YARP API Gateway</li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-8 pt-6 text-center">
            <p className="text-sm text-gray-500">
              &copy; {new Date().getFullYear()} AutoVault. Built with microservices architecture.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
