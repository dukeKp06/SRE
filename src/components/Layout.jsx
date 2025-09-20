import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Activity, Menu, X } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

const Layout = () => {
  const location = useLocation();
  const { lastUpdated } = useAppContext();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Left side - Logo and Company */}
            <div className="flex items-center gap-3">
              <img
                src="https://cdn.prod.website-files.com/63dc61d144eece698f81dda6/642b64b4f2d57da6de0aaea2_Turium%20Favicon.png"
                alt="TuriumCorp Logo"
                className="w-8 h-8 rounded-lg"
              />
              <div className="hidden sm:block">
                <h1 className="text-xl font-semibold text-gray-900">TuriumCorp</h1>
                <p className="text-xs text-gray-500">SRE Dashboard</p>
              </div>
              <div className="sm:hidden">
                <h1 className="text-lg font-semibold text-gray-900">TuriumCorp</h1>
              </div>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex">
              <Link
                to="/services"
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${location.pathname.startsWith('/services')
                  ? 'bg-gray-100 text-gray-900'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
              >
                <Activity className="w-4 h-4" />
                Services Dashboard
              </Link>
            </nav>

            {/* Right side - Status and Menu */}
            <div className="flex items-center gap-2 sm:gap-4">
              {/* Live indicator - always visible */}
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm text-gray-500">Live</span>
              </div>

              {/* Last updated - hidden on mobile */}
              <div className="hidden lg:block text-sm text-gray-500">
                {lastUpdated ? `Last updated: ${new Date(lastUpdated).toLocaleTimeString()}` : 'Updating...'}
              </div>

              {/* Last updated - mobile version (shorter) */}
              <div className="lg:hidden hidden sm:block text-xs text-gray-500">
                {lastUpdated ? new Date(lastUpdated).toLocaleTimeString() : 'Updating...'}
              </div>

              {/* Avatar - hidden on small mobile */}
              <div className="hidden sm:flex w-8 h-8 bg-gray-300 rounded-full items-center justify-center">
                <span className="text-xs font-semibold text-gray-600">SRE</span>
              </div>

              {/* Mobile menu button */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-2 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              >
                {isMobileMenuOpen ? (
                  <X className="w-5 h-5" />
                ) : (
                  <Menu className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>

          {/* Mobile Navigation Menu */}
          {isMobileMenuOpen && (
            <div className="md:hidden border-t bg-white">
              <div className="px-2 pt-2 pb-3 space-y-1">
                <Link
                  to="/services"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${location.pathname.startsWith('/services')
                    ? 'bg-gray-100 text-gray-900'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                    }`}
                >
                  <Activity className="w-4 h-4" />
                  Services Dashboard
                </Link>

                {/* Mobile-only last updated info */}
                <div className="px-3 py-2 text-xs text-gray-500 border-t">
                  {lastUpdated ? `Last updated: ${new Date(lastUpdated).toLocaleString()}` : 'Updating...'}
                </div>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
