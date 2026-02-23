import { useState, useEffect } from 'react';
import { listingsAPI } from '../services/api';
import ListingCard from '../components/ListingCard';
import SearchFilters from '../components/SearchFilters';
import { AlertCircle, Car, Shield, Zap, Users, TrendingUp } from 'lucide-react';

const Home = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 12,
    totalCount: 0,
    totalPages: 0,
  });

  const fetchListings = async (filters = {}) => {
    setLoading(true);
    setError(null);
    try {
      const response = await listingsAPI.getAll({
        ...filters,
        pageNumber: pagination.page,
        pageSize: pagination.pageSize,
      });
      setListings(response.data.items);
      setPagination({
        ...pagination,
        totalCount: response.data.totalCount,
        totalPages: response.data.totalPages,
      });
    } catch (err) {
      setError('Failed to load listings. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, []);

  return (
    <div className="fade-in">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-gray-900 via-indigo-950 to-purple-950">
        {/* Decorative elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-sm font-medium mb-6">
              <Zap className="w-3.5 h-3.5 mr-1.5" />
              Powered by Microservices
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white mb-6 tracking-tight">
              Find Your Perfect
              <span className="block bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mt-1">
                Vehicle Today
              </span>
            </h1>
            
            <p className="text-lg sm:text-xl text-gray-400 mb-10 leading-relaxed max-w-2xl mx-auto">
              Browse quality vehicles from trusted sellers. Lightning-fast search 
              powered by Redis caching and a modern microservices backend.
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto mt-8">
            {[
              { icon: Car, label: 'Vehicles Listed', value: pagination.totalCount || '...' },
              { icon: Shield, label: 'Verified Sellers', value: '100%' },
              { icon: Zap, label: 'Avg Response', value: '<50ms' },
              { icon: TrendingUp, label: 'Satisfaction', value: '99%' },
            ].map(({ icon: Icon, label, value }, i) => (
              <div key={i} className="text-center p-3 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
                <Icon className="w-5 h-5 text-indigo-400 mx-auto mb-1" />
                <div className="text-xl font-bold text-white">{value}</div>
                <div className="text-xs text-gray-500">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Search Filters */}
        <div className="-mt-8 relative z-10 mb-10">
          <SearchFilters onSearch={fetchListings} />
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-100 text-red-700 px-5 py-4 rounded-xl mb-8 flex items-center shadow-sm">
            <AlertCircle className="w-5 h-5 mr-3 flex-shrink-0" />
            <span className="font-medium">{error}</span>
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="flex flex-col justify-center items-center py-24">
            <div className="relative">
              <div className="w-14 h-14 border-4 border-indigo-100 rounded-full"></div>
              <div className="w-14 h-14 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
            </div>
            <p className="mt-4 text-gray-500 font-medium">Loading vehicles...</p>
          </div>
        ) : listings.length === 0 ? (
          <div className="text-center py-24">
            <Car className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-2xl font-semibold text-gray-400">No listings found</p>
            <p className="text-gray-500 mt-2">Try adjusting your search filters</p>
          </div>
        ) : (
          <>
            {/* Results Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Available Vehicles</h2>
                <p className="text-sm text-gray-500 mt-0.5">
                  Showing <span className="font-semibold text-gray-700">{listings.length}</span> of{' '}
                  <span className="font-semibold text-gray-700">{pagination.totalCount}</span> vehicles
                </p>
              </div>
            </div>

            {/* Listings Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {listings.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Home;
