import { useState } from 'react';
import { Search, X, SlidersHorizontal } from 'lucide-react';

const SearchFilters = ({ onSearch }) => {
  const [filters, setFilters] = useState({
    make: '',
    model: '',
    minYear: '',
    maxYear: '',
    minPrice: '',
    maxPrice: '',
    locationCity: '',
  });
  const [expanded, setExpanded] = useState(false);

  const handleChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanFilters = Object.fromEntries(
      Object.entries(filters).filter(([_, value]) => value !== '')
    );
    
    // Convert price from dollars to cents
    if (cleanFilters.minPrice) cleanFilters.minPrice = cleanFilters.minPrice * 100;
    if (cleanFilters.maxPrice) cleanFilters.maxPrice = cleanFilters.maxPrice * 100;
    
    onSearch(cleanFilters);
  };

  const handleReset = () => {
    setFilters({
      make: '',
      model: '',
      minYear: '',
      maxYear: '',
      minPrice: '',
      maxPrice: '',
      locationCity: '',
    });
    onSearch({});
  };

  const activeFilterCount = Object.values(filters).filter(v => v !== '').length;

  return (
    <div className="card-elevated p-6">
      <form onSubmit={handleSubmit}>
        {/* Primary search row */}
        <div className="flex flex-col sm:flex-row gap-3 mb-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-gray-400" />
            <input
              type="text"
              name="make"
              value={filters.make}
              onChange={handleChange}
              placeholder="Search by make (e.g., Toyota, BMW)"
              className="input-field pl-10"
            />
          </div>
          <div className="flex-1">
            <input
              type="text"
              name="model"
              value={filters.model}
              onChange={handleChange}
              placeholder="Model (e.g., Camry, X5)"
              className="input-field"
            />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="btn-primary whitespace-nowrap">
              <Search className="w-4 h-4 mr-1.5 inline" />
              Search
            </button>
            <button
              type="button"
              onClick={() => setExpanded(!expanded)}
              className={`btn-secondary whitespace-nowrap relative ${expanded ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : ''}`}
            >
              <SlidersHorizontal className="w-4 h-4 mr-1.5 inline" />
              Filters
              {activeFilterCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-indigo-600 text-white text-xs rounded-full flex items-center justify-center font-bold">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>
        </div>
        
        {/* Expanded filters */}
        {expanded && (
          <div className="pt-4 border-t border-gray-100 fade-in">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                  Min Year
                </label>
                <input
                  type="number"
                  name="minYear"
                  value={filters.minYear}
                  onChange={handleChange}
                  placeholder="2015"
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                  Max Year
                </label>
                <input
                  type="number"
                  name="maxYear"
                  value={filters.maxYear}
                  onChange={handleChange}
                  placeholder="2024"
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                  Min Price
                </label>
                <input
                  type="number"
                  name="minPrice"
                  value={filters.minPrice}
                  onChange={handleChange}
                  placeholder="$10,000"
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                  Max Price
                </label>
                <input
                  type="number"
                  name="maxPrice"
                  value={filters.maxPrice}
                  onChange={handleChange}
                  placeholder="$50,000"
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                  City
                </label>
                <input
                  type="text"
                  name="locationCity"
                  value={filters.locationCity}
                  onChange={handleChange}
                  placeholder="Seattle"
                  className="input-field"
                />
              </div>
            </div>
            
            <div className="flex justify-end mt-3">
              <button 
                type="button" 
                onClick={handleReset} 
                className="text-sm text-gray-500 hover:text-red-600 transition-colors flex items-center"
              >
                <X className="w-3.5 h-3.5 mr-1" />
                Clear all filters
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};

export default SearchFilters;
