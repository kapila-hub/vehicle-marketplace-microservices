import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { listingsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { MapPin, Gauge, Calendar, ArrowLeft, Trash2, AlertCircle, Clock, ImageOff, Share2, ChevronLeft, ChevronRight } from 'lucide-react';
import { getVehicleGallery, getBrandGradient } from '../utils/vehicleImages';

const ListingDetail = () => {
  const { id } = useParams();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchListing();
  }, [id]);

  const fetchListing = async () => {
    try {
      const response = await listingsAPI.getById(id);
      setListing(response.data);
    } catch (err) {
      setError('Failed to load listing');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this listing?')) return;

    setDeleting(true);
    try {
      await listingsAPI.delete(id);
      navigate('/my-listings');
    } catch (err) {
      alert('Failed to delete listing');
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="relative">
          <div className="w-14 h-14 border-4 border-indigo-100 rounded-full"></div>
          <div className="w-14 h-14 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
        </div>
        <p className="mt-4 text-gray-500 font-medium">Loading vehicle details...</p>
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-red-50 border border-red-100 text-red-700 px-6 py-4 rounded-xl flex items-center">
          <AlertCircle className="w-6 h-6 mr-3 flex-shrink-0" />
          <span className="text-lg font-medium">{error || 'Listing not found'}</span>
        </div>
      </div>
    );
  }

  const price = (listing.priceCents / 100).toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
  });

  const isOwner = user?.id === listing.sellerUserId;
  const gallery = getVehicleGallery(listing.make);
  const gradient = getBrandGradient(listing.make);
  const currentImage = gallery[currentImageIndex];

  const handleNextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % gallery.length);
  };

  const handlePrevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + gallery.length) % gallery.length);
  };

  return (
    <div className="fade-in">
      {/* Hero Image Section */}
      <div className="relative h-[28rem] lg:h-[32rem] bg-gray-900 overflow-hidden group">
        {!imgError ? (
          <img
            key={currentImageIndex}
            src={currentImage}
            alt={`${listing.year} ${listing.make} ${listing.model} - Photo ${currentImageIndex + 1}`}
            className="w-full h-full object-cover transition-opacity duration-300"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className={`w-full h-full bg-gradient-to-br ${gradient} flex items-center justify-center`}>
            <ImageOff className="w-20 h-20 text-white/20" />
          </div>
        )}
        
        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-black/30"></div>
        
        {/* Image Navigation - Previous */}
        {gallery.length > 1 && (
          <button
            onClick={handlePrevImage}
            className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-white/10 backdrop-blur-md border border-white/20 text-white rounded-full hover:bg-white/20 transition-all opacity-0 group-hover:opacity-100"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        {/* Image Navigation - Next */}
        {gallery.length > 1 && (
          <button
            onClick={handleNextImage}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-white/10 backdrop-blur-md border border-white/20 text-white rounded-full hover:bg-white/20 transition-all opacity-0 group-hover:opacity-100"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}

        {/* Image Counter */}
        {gallery.length > 1 && (
          <div className="absolute bottom-4 left-4 px-3 py-1 bg-black/40 backdrop-blur-sm border border-white/20 text-white text-xs font-medium rounded-full">
            {currentImageIndex + 1} / {gallery.length}
          </div>
        )}
        
        {/* Back button */}
        <div className="absolute top-4 left-4 sm:top-6 sm:left-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center px-4 py-2 bg-white/10 backdrop-blur-md border border-white/20 text-white rounded-xl hover:bg-white/20 transition-all text-sm font-medium"
          >
            <ArrowLeft className="w-4 h-4 mr-1.5" />
            Back
          </button>
        </div>

        {/* Share button */}
        <div className="absolute top-4 right-4 sm:top-6 sm:right-6">
          <button
            onClick={() => navigator.clipboard?.writeText(window.location.href)}
            className="flex items-center px-4 py-2 bg-white/10 backdrop-blur-md border border-white/20 text-white rounded-xl hover:bg-white/20 transition-all text-sm font-medium"
          >
            <Share2 className="w-4 h-4 mr-1.5" />
            Share
          </button>
        </div>
        
        {/* Title overlay at bottom */}
        <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
          <div className="max-w-7xl mx-auto">
            <div className="inline-flex items-center px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm border border-white/10 text-white/80 text-sm font-medium mb-3">
              {listing.year} &middot; {listing.make}
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white mb-3 tracking-tight">
              {listing.year} {listing.make} {listing.model}
            </h1>
            <div className="text-3xl sm:text-4xl font-extrabold text-white">
              {price}
            </div>
          </div>
        </div>

        {/* Thumbnail Gallery */}
        {gallery.length > 1 && (
          <div className="absolute bottom-20 left-0 right-0 flex justify-center gap-2 px-4">
            {gallery.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentImageIndex(idx)}
                className={`h-12 w-12 rounded-lg overflow-hidden border-2 transition-all ${
                  idx === currentImageIndex
                    ? 'border-white ring-2 ring-white/50 scale-110'
                    : 'border-white/30 hover:border-white/60 opacity-70 hover:opacity-100'
                }`}
              >
                <img src={img} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Details Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-4">
              <div className="card-elevated p-5 text-center">
                <Gauge className="w-6 h-6 text-indigo-500 mx-auto mb-2" />
                <p className="text-2xl font-bold text-gray-900">{listing.mileageKm.toLocaleString()}</p>
                <p className="text-xs text-gray-500 uppercase tracking-wider mt-1">Kilometers</p>
              </div>
              <div className="card-elevated p-5 text-center">
                <Calendar className="w-6 h-6 text-indigo-500 mx-auto mb-2" />
                <p className="text-2xl font-bold text-gray-900">{listing.year}</p>
                <p className="text-xs text-gray-500 uppercase tracking-wider mt-1">Year</p>
              </div>
              <div className="card-elevated p-5 text-center">
                <MapPin className="w-6 h-6 text-indigo-500 mx-auto mb-2" />
                <p className="text-2xl font-bold text-gray-900">{listing.locationCity}</p>
                <p className="text-xs text-gray-500 uppercase tracking-wider mt-1">Location</p>
              </div>
            </div>

            {/* Description */}
            <div className="card-elevated p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">About This Vehicle</h2>
              <p className="text-gray-600 text-base leading-relaxed">{listing.description}</p>
            </div>

            {/* Listing Info */}
            <div className="card-elevated p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Listing Details</h2>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center text-gray-500">
                  <Clock className="w-4 h-4 mr-2 text-gray-400" />
                  Listed {new Date(listing.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                </div>
                {listing.updatedAt !== listing.createdAt && (
                  <div className="flex items-center text-gray-500">
                    <Clock className="w-4 h-4 mr-2 text-gray-400" />
                    Updated {new Date(listing.updatedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Price Card */}
            <div className="card-elevated p-6 sticky top-20">
              <div className="text-center mb-6">
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Listed Price</p>
                <p className="text-4xl font-extrabold gradient-text">{price}</p>
              </div>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm py-2 border-b border-gray-100">
                  <span className="text-gray-500">Make</span>
                  <span className="font-semibold text-gray-900">{listing.make}</span>
                </div>
                <div className="flex justify-between text-sm py-2 border-b border-gray-100">
                  <span className="text-gray-500">Model</span>
                  <span className="font-semibold text-gray-900">{listing.model}</span>
                </div>
                <div className="flex justify-between text-sm py-2 border-b border-gray-100">
                  <span className="text-gray-500">Year</span>
                  <span className="font-semibold text-gray-900">{listing.year}</span>
                </div>
                <div className="flex justify-between text-sm py-2 border-b border-gray-100">
                  <span className="text-gray-500">Mileage</span>
                  <span className="font-semibold text-gray-900">{listing.mileageKm.toLocaleString()} km</span>
                </div>
                <div className="flex justify-between text-sm py-2">
                  <span className="text-gray-500">Location</span>
                  <span className="font-semibold text-gray-900">{listing.locationCity}</span>
                </div>
              </div>

              <button className="w-full btn-primary py-3 text-base mb-3">
                Contact Seller
              </button>
              
              {isOwner && (
                <button
                  onClick={handleDelete}
                  disabled={deleting}
                  className="w-full btn-danger py-3 text-base flex items-center justify-center disabled:opacity-50"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  {deleting ? 'Deleting...' : 'Delete Listing'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ListingDetail;
