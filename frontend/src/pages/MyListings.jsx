import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { listingsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import ListingCard from '../components/ListingCard';
import { AlertCircle, Package, PlusCircle } from 'lucide-react';

const MyListings = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    fetchMyListings();
  }, []);

  const fetchMyListings = async () => {
    setLoading(true);
    try {
      const response = await listingsAPI.getAll({ pageSize: 100 });
      // Filter listings by current user
      const myListings = response.data.items.filter(
        (listing) => listing.sellerUserId === user.id
      );
      setListings(myListings);
    } catch (err) {
      setError('Failed to load your listings');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="relative">
          <div className="w-14 h-14 border-4 border-indigo-100 rounded-full"></div>
          <div className="w-14 h-14 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
        </div>
        <p className="mt-4 text-gray-500 font-medium">Loading your listings...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">My Listings</h1>
          <p className="text-gray-500 mt-1">
            Manage your vehicle listings
          </p>
        </div>
        <Link to="/create-listing" className="btn-primary flex items-center">
          <PlusCircle className="w-4 h-4 mr-1.5" />
          New Listing
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-100 text-red-700 px-5 py-4 rounded-xl mb-8 flex items-center">
          <AlertCircle className="w-5 h-5 mr-3 flex-shrink-0" />
          <span className="font-medium">{error}</span>
        </div>
      )}

      {listings.length === 0 ? (
        <div className="text-center py-24">
          <div className="w-20 h-20 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Package className="w-10 h-10 text-gray-400" />
          </div>
          <p className="text-2xl font-semibold text-gray-400 mb-2">No listings yet</p>
          <p className="text-gray-500 mb-6">Create your first listing to start selling</p>
          <Link to="/create-listing" className="btn-primary inline-flex items-center">
            <PlusCircle className="w-4 h-4 mr-1.5" />
            Create Listing
          </Link>
        </div>
      ) : (
        <>
          <div className="mb-6">
            <p className="text-sm text-gray-500">
              <span className="font-semibold text-gray-700">{listings.length}</span> active listing{listings.length !== 1 ? 's' : ''}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {listings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default MyListings;
