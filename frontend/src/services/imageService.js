/**
 * Image Service - Handles all vehicle image operations
 * 
 * Production-ready image management with:
 * - Centralized configuration
 * - Error handling and fallbacks
 * - Lazy loading support
 * - Caching strategy
 * - Environment-based image sources
 */

import axios from 'axios';

// Image configuration by environment
const IMAGE_CONFIG = {
  // In production, use backend API or CDN
  // For now, fallback to public service with environment override
  imageSourceUrl: import.meta.env.VITE_IMAGE_API_URL || 'http://localhost:8080/api/images',
  timeout: 5000,
  retryAttempts: 2,
  cacheExpiry: 24 * 60 * 60 * 1000, // 24 hours
};

// Local cache for images
const imageCache = new Map();
const failedUrls = new Set();

/**
 * Get vehicle images from backend API
 * Falls back to local gallery if API unavailable
 */
export async function getVehicleGallery(make) {
  const cacheKey = `gallery_${make}`;
  
  try {
    // Check cache first
    const cached = imageCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < IMAGE_CONFIG.cacheExpiry) {
      return cached.data;
    }

    // Try to fetch from backend API
    try {
      const response = await axios.get(`${IMAGE_CONFIG.imageSourceUrl}/vehicle/${make.toLowerCase()}`, {
        timeout: IMAGE_CONFIG.timeout,
      });
      
      if (response.data?.images?.length > 0) {
        // Cache the result
        imageCache.set(cacheKey, {
          data: response.data.images,
          timestamp: Date.now(),
        });
        return response.data.images;
      }
    } catch (apiError) {
      console.warn(`Image API error for ${make}:`, apiError.message);
      // Fall through to local gallery
    }

    // Fallback to local gallery if API fails
    return getLocalGallery(make);
  } catch (error) {
    console.error('Error loading vehicle gallery:', error);
    return getLocalGallery(make, true); // Return generic fallback
  }
}

/**
 * Get primary image for a vehicle
 * Same as getVehicleGallery but returns only first image
 */
export async function getVehicleImage(make, model, size = 'card') {
  const gallery = await getVehicleGallery(make);
  return gallery?.[0] || getPlaceholderImage(size);
}

/**
 * Local gallery fallback (for when API is unavailable)
 * Import from vehicleImages only as last resort
 */
function getLocalGallery(make, failover = false) {
  try {
    // Lazy load vehicleImages only when needed
    const vehicleImages = require('../utils/vehicleImages');
    const images = vehicleImages.getVehicleGallery(make);
    
    console.info(`Loaded images for ${make} from local gallery${failover ? ' (failover)' : ''}`);
    return images;
  } catch (error) {
    console.error('Local gallery fallback failed:', error);
    return getGenericFallback();
  }
}

/**
 * Generic fallback images
 */
function getGenericFallback() {
  return [
    'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?w=1200&q=80&auto=format&fit=crop',
  ];
}

/**
 * Get placeholder image by size
 * Used when no images available
 */
function getPlaceholderImage(size = 'card') {
  // Return a solid color or minimal SVG instead of network request
  const colors = ['e5e7eb', 'f3f4f6', 'd1d5db'];
  const randomColor = colors[Math.floor(Math.random() * colors.length)];
  return `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600'%3E%3Crect fill='%23${randomColor}' width='800' height='600'/%3E%3C/svg%3E`;
}

/**
 * Validate image URL is accessible
 * Call on component mount to pre-check images
 */
export async function validateImageUrl(url) {
  if (!url || failedUrls.has(url)) {
    return false;
  }

  try {
    const response = await fetch(url, { method: 'HEAD', timeout: IMAGE_CONFIG.timeout });
    if (!response.ok) {
      failedUrls.add(url);
      return false;
    }
    return true;
  } catch (error) {
    failedUrls.add(url);
    return false;
  }
}

/**
 * Clear image cache (useful for testing or cache invalidation)
 */
export function clearImageCache() {
  imageCache.clear();
  failedUrls.clear();
}

/**
 * Get brand gradient styling
 */
export { getBrandGradient } from '../utils/vehicleImages';
