import React, { useState, useEffect } from 'react';
import { Search, Filter } from 'lucide-react';
import { useDebounce } from '../hooks/useDebounce';

const SERVICE_STATUSES = ['All', 'Online', 'Offline', 'Degraded'];

const ServiceFilters = ({ filters, onFiltersChange }) => {
  const [searchTerm, setSearchTerm] = useState(filters.name_like || '');
  const debouncedSearchTerm = useDebounce(searchTerm, 400);

  
  useEffect(() => {
    onFiltersChange({
      ...filters,
      name_like: debouncedSearchTerm
    });
  }, [debouncedSearchTerm]);

  // Sync with external filter changes (like reset)
  useEffect(() => {
    if (filters.name_like !== searchTerm) {
      setSearchTerm(filters.name_like || '');
    }
  }, [filters.name_like]);

  const handleStatusChange = (status) => {
    onFiltersChange({
      ...filters,
      status: status === 'All' ? '' : status
    });
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow space-y-4">
      <div className="flex items-center gap-4">
        <Filter className="w-5 h-5 text-gray-500" />
        <span className="font-medium text-gray-700">Filters</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Search */}
        <div>
          <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-2">
            Search Services
          </label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              id="search"
              value={searchTerm}
              onChange={handleSearchChange}
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              placeholder="Search by service name..."
            />
          </div>
        </div>

        {/* Status Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Filter by Status
          </label>
          <div className="flex flex-wrap gap-2">
            {SERVICE_STATUSES.map(status => (
              <button
                key={status}
                onClick={() => handleStatusChange(status)}
                className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
                  (status === 'All' && !filters.status) || filters.status === status
                    ? 'bg-gray-900 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServiceFilters;
