import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { listingsAPI } from '../services/api';
import { PlusCircle, AlertCircle, CheckCircle, Car, ArrowRight, Camera, ChevronLeft, ChevronRight } from 'lucide-react';
import { getVehicleGallery, getBrandGradient } from '../utils/vehicleImages';

const CreateListing = () => {
  const [formData, setFormData] = useState({
    make: '',
    model: '',
    year: new Date().getFullYear(),
    priceCents: '',
    mileageKm: '',
    locationCity: '',
    description: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [previewImageIndex, setPreviewImageIndex] = useState(0);
  const navigate = useNavigate();

  const previewGallery = formData.make ? getVehicleGallery(formData.make) : [];
  const previewImage = previewGallery[previewImageIndex] || null;
  const gradient = formData.make ? getBrandGradient(formData.make) : 'from-indigo-700/80 to-purple-900/80';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const listingData = {
        ...formData,
        priceCents: Math.round(parseFloat(formData.priceCents) * 100),
        mileageKm: parseInt(formData.mileageKm),
        year: parseInt(formData.year),
      };

      await listingsAPI.create(listingData);
      setSuccess(true);
      setTimeout(() => navigate('/'), 1500);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create listing. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleNextPreviewImage = () => {
    setPreviewImageIndex((prev) => (prev + 1) % previewGallery.length);
  };

  const handlePrevPreviewImage = () => {
    setPreviewImageIndex((prev) => (prev - 1 + previewGallery.length) % previewGallery.length);
  };

  if (success) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 fade-in">
        <div className="text-center">
          <div className="w-20 h-20 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-5">
            <CheckCircle className="w-10 h-10 text-emerald-600" />
          </div>
          <h2 className="text-3xl font-extrabold text-gray-900 mb-2">Listing Created!</h2>
          <p className="text-gray-500">Redirecting to homepage...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900">Sell Your Vehicle</h1>
        <p className="text-gray-500 mt-1">Fill out the details below to list your vehicle on the marketplace</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form */}
        <div className="lg:col-span-2">
          <div className="card-elevated p-6">
            {error && (
              <div className="bg-red-50 border border-red-100 text-red-700 px-4 py-3 rounded-xl mb-6 flex items-center text-sm">
                <AlertCircle className="w-4 h-4 mr-2.5 flex-shrink-0" />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Vehicle Info */}
              <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Vehicle Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Make *</label>
                    <input
                      type="text"
                      required
                      value={formData.make}
                      onChange={(e) => setFormData({ ...formData, make: e.target.value })}
                      className="input-field"
                      placeholder="Toyota"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Model *</label>
                    <input
                      type="text"
                      required
                      value={formData.model}
                      onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                      className="input-field"
                      placeholder="Camry"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Year *</label>
                    <input
                      type="number"
                      required
                      min="1900"
                      max={new Date().getFullYear() + 1}
                      value={formData.year}
                      onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Mileage (km) *</label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={formData.mileageKm}
                      onChange={(e) => setFormData({ ...formData, mileageKm: e.target.value })}
                      className="input-field"
                      placeholder="50000"
                    />
                  </div>
                </div>
              </div>

              {/* Pricing & Location */}
              <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Pricing & Location</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Price ($) *</label>
                    <input
                      type="number"
                      required
                      min="0"
                      step="0.01"
                      value={formData.priceCents}
                      onChange={(e) => setFormData({ ...formData, priceCents: e.target.value })}
                      className="input-field"
                      placeholder="25000"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">City *</label>
                    <input
                      type="text"
                      required
                      value={formData.locationCity}
                      onChange={(e) => setFormData({ ...formData, locationCity: e.target.value })}
                      className="input-field"
                      placeholder="Seattle"
                    />
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Description</h3>
                <textarea
                  required
                  rows="5"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="input-field resize-none"
                  placeholder="Describe your vehicle's condition, features, history, and any additional details that would help buyers..."
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary py-3 text-base disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></div>
                    Creating Listing...
                  </>
                ) : (
                  <>
                    Publish Listing
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Preview Sidebar */}
        <div className="space-y-6">
          <div className="card-elevated overflow-hidden sticky top-20">
            <div className="p-4 border-b border-gray-100">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Live Preview</h3>
            </div>
            
            {/* Image Preview */}
            <div className="h-48 bg-gray-100 relative overflow-hidden group">
              {previewImage ? (
                <>
                  <img src={previewImage} alt="Vehicle preview" className="w-full h-full object-cover" />
                  
                  {/* Image Navigation - Previous */}
                  {previewGallery.length > 1 && (
                    <button
                      onClick={handlePrevPreviewImage}
                      className="absolute left-2 top-1/2 -translate-y-1/2 p-2 bg-white/10 backdrop-blur-md border border-white/20 text-white rounded-full hover:bg-white/20 transition-all opacity-0 group-hover:opacity-100"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                  )}

                  {/* Image Navigation - Next */}
                  {previewGallery.length > 1 && (
                    <button
                      onClick={handleNextPreviewImage}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-white/10 backdrop-blur-md border border-white/20 text-white rounded-full hover:bg-white/20 transition-all opacity-0 group-hover:opacity-100"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  )}

                  {/* Image Counter */}
                  {previewGallery.length > 1 && (
                    <div className="absolute bottom-2 right-2 px-2 py-0.5 bg-black/40 backdrop-blur-sm rounded text-white text-xs font-medium">
                      {previewImageIndex + 1}/{previewGallery.length}
                    </div>
                  )}
                  
                  <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/50 to-transparent"></div>
                </>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
                  <Camera className="w-8 h-8 mb-2" />
                  <span className="text-xs">Enter make to see preview</span>
                </div>
              )}
              {formData.priceCents && previewImage && (
                <div className="absolute bottom-2 left-3 text-xl font-extrabold text-white drop-shadow-lg">
                  ${parseFloat(formData.priceCents).toLocaleString()}
                </div>
              )}
            </div>
            
            <div className="p-4">
              <p className="text-base font-bold text-gray-900 mb-1">
                {formData.year || '----'} {formData.make || 'Make'} {formData.model || 'Model'}
              </p>
              <div className="flex flex-wrap gap-2 text-xs text-gray-500 mb-2">
                {formData.mileageKm && <span className="px-2 py-0.5 bg-gray-50 rounded">{parseInt(formData.mileageKm).toLocaleString()} km</span>}
                {formData.locationCity && <span className="px-2 py-0.5 bg-gray-50 rounded">{formData.locationCity}</span>}
              </div>
              {formData.description && (
                <p className="text-xs text-gray-500 line-clamp-3">{formData.description}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateListing;
