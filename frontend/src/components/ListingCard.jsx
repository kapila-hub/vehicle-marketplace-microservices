import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Gauge, ArrowUpRight, ImageOff, Camera } from 'lucide-react';
import { getVehicleImage, getVehicleGallery, getBrandGradient } from '../utils/vehicleImages';

const ListingCard = ({ listing }) => {
  const [imgError, setImgError] = useState(false);
  const price = (listing.priceCents / 100).toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
  });

  const imageUrl = getVehicleImage(listing.make, listing.model, 'card');
  const gallery = getVehicleGallery(listing.make);
  const gradient = getBrandGradient(listing.make);

  return (
    <Link to={`/listings/${listing.id}`} className="block group">
      <div className="card overflow-hidden h-full hover:-translate-y-1">
        {/* Vehicle Image */}
        <div className="relative h-52 overflow-hidden bg-gray-200">
          {!imgError ? (
            <img
              src={imageUrl}
              alt={`${listing.year} ${listing.make} ${listing.model}`}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
              onError={() => setImgError(true)}
              loading="lazy"
            />
          ) : (
            <div className={`w-full h-full bg-gradient-to-br ${gradient} flex items-center justify-center`}>
              <ImageOff className="w-10 h-10 text-white/40" />
            </div>
          )}
          
          {/* Overlay gradient at bottom */}
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/60 to-transparent"></div>
          
          {/* Price overlay */}
          <div className="absolute bottom-3 left-3 text-2xl font-extrabold text-white drop-shadow-lg">
            {price}
          </div>
          
          {/* Year badge */}
          <div className="absolute top-3 left-3 px-2.5 py-1 bg-black/30 backdrop-blur-md rounded-lg text-white text-xs font-bold border border-white/10">
            {listing.year}
          </div>
          
          {/* Gallery indicator */}
          {gallery.length > 1 && (
            <div className="absolute top-3 right-3 flex items-center gap-1 px-2.5 py-1 bg-black/30 backdrop-blur-md rounded-lg text-white text-xs font-bold border border-white/10">
              <Camera className="w-3.5 h-3.5" />
              {gallery.length}
            </div>
          )}
          
          {/* Arrow indicator */}
          <div className="absolute bottom-3 right-3 w-8 h-8 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 border border-white/10">
            <ArrowUpRight className="w-4 h-4 text-white" />
          </div>
        </div>

        <div className="p-4">
          {/* Title */}
          <h3 className="text-base font-bold text-gray-900 leading-tight mb-2">
            {listing.year} {listing.make} {listing.model}
          </h3>

          {/* Details Row */}
          <div className="flex items-center flex-wrap gap-2 text-sm text-gray-500 mb-3">
            <span className="inline-flex items-center px-2.5 py-1 bg-gray-50 rounded-lg">
              <Gauge className="w-3.5 h-3.5 mr-1.5 text-gray-400" />
              {listing.mileageKm.toLocaleString()} km
            </span>
            <span className="inline-flex items-center px-2.5 py-1 bg-gray-50 rounded-lg">
              <MapPin className="w-3.5 h-3.5 mr-1.5 text-gray-400" />
              {listing.locationCity}
            </span>
          </div>

          {/* Description */}
          <p className="text-gray-500 text-sm line-clamp-2 leading-relaxed">{listing.description}</p>
        </div>
      </div>
    </Link>
  );
};

export default ListingCard;
