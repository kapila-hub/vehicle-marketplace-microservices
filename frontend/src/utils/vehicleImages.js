/**
 * Vehicle Image Gallery - Local Fallback Implementation
 * 
 * ⚠️  ARCHITECTURE NOTE:
 * This file provides local, hardcoded image data as a fallback/MVP solution.
 * 
 * PRODUCTION ARCHITECTURE:
 * In a production system, this data would be:
 * 1. Served from a backend API: /api/images/vehicle/{make}
 * 2. Stored in a database or cloud storage (AWS S3, Azure Blob)
 * 3. Distributed via CDN for global performance
 * 4. Managed through an admin dashboard (no code changes needed)
 * 
 * CURRENT DESIGN:
 * - Makes for fast MVP development and offline capability
 * - Easily replaced by backend API via imageService.js abstraction layer
 * - See ARCHITECTURE_IMAGES.md for full system design
 * - See imageService.js for API integration entry point
 * 
 * Each make has 3-4 high-quality images from Unsplash for:
 * - Card display (800px width)
 * - Detail page hero (1200px width)
 * - Gallery carousel browsing
 */

// Multiple images per make (300-400px for thumbnails, 800-1200px for full display)
const makeGalleries = {
  toyota: [
    'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1566023967268-de0bedfb24e9?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1621858346565-736f718cce4e?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1616694478259-97fa89dc2d6f?w=1200&q=80&auto=format&fit=crop',
  ],
  honda: [
    'https://images.unsplash.com/photo-1606611013016-969c19ba27a5?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1580093365033-f4e1b3c7ebdc?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1618834546389-0808bf3267e5?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1606995595916-7cf60e4f9a67?w=1200&q=80&auto=format&fit=crop',
  ],
  tesla: [
    'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1619317190228-a32c69db42d2?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1536700503339-1e4b06520771?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1615162692292-7ac56d7f7f1e?w=1200&q=80&auto=format&fit=crop',
  ],
  ford: [
    'https://images.unsplash.com/photo-1590362891991-f776e747a588?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1584345604476-8ec5f27bef8b?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1621034849234-0d83be5ae6b8?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1615233879865-1e6f0d896c93?w=1200&q=80&auto=format&fit=crop',
  ],
  bmw: [
    'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1520050206-77282da88b0d?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1553882900-d5160061e498?w=1200&q=80&auto=format&fit=crop',
  ],
  chevrolet: [
    'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1603553329474-99f95f35394f?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1612536315526-70154a0a9ed0?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1621034849234-0d83be5ae6b8?w=1200&q=80&auto=format&fit=crop',
  ],
  mazda: [
    'https://images.unsplash.com/photo-1612825173281-9a193378527e?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1606228122455-8ffa37c3c0f9?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1615841537684-d37fef695ba8?w=1200&q=80&auto=format&fit=crop',
  ],
  nissan: [
    'https://images.unsplash.com/photo-1609521263047-f8f205293f24?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1606995595916-7cf60e4f9a67?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1618834546389-0808bf3267e5?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1615233879865-1e6f0d896c93?w=1200&q=80&auto=format&fit=crop',
  ],
  mercedes: [
    'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1617531653332-bd46c24f2068?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1553882900-d5160061e498?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1606660265514-358ebbbf1591?w=1200&q=80&auto=format&fit=crop',
  ],
  audi: [
    'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1614162118010-2f0a5e5f1d7c?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1606660265514-358ebbbf1591?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1553882900-d5160061e498?w=1200&q=80&auto=format&fit=crop',
  ],
  volkswagen: [
    'https://images.unsplash.com/photo-1622353219448-46a009f0d44f?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1606228122455-8ffa37c3c0f9?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1618834546389-0808bf3267e5?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1615233879865-1e6f0d896c93?w=1200&q=80&auto=format&fit=crop',
  ],
  hyundai: [
    'https://images.unsplash.com/photo-1629897048514-3dd7414ccd7e?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1615844730716-2b5937e0c8d5?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1606228122455-8ffa37c3c0f9?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1618834546389-0808bf3267e5?w=1200&q=80&auto=format&fit=crop',
  ],
  kia: [
    'https://images.unsplash.com/photo-1619682817481-e994891cd1f6?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1615844730716-2b5937e0c8d5?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1606228122455-8ffa37c3c0f9?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1615233879865-1e6f0d896c93?w=1200&q=80&auto=format&fit=crop',
  ],
  subaru: [
    'https://images.unsplash.com/photo-1626443252351-4f3f9f6a4b6b?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1618834546389-0808bf3267e5?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1606228122455-8ffa37c3c0f9?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1615233879865-1e6f0d896c93?w=1200&q=80&auto=format&fit=crop',
  ],
  lexus: [
    'https://images.unsplash.com/photo-1621993202323-eb4a5797f0b3?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1553882900-d5160061e498?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1606660265514-358ebbbf1591?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1618834546389-0808bf3267e5?w=1200&q=80&auto=format&fit=crop',
  ],
  porsche: [
    'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1610818313362-68c71440b58e?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1606660265514-358ebbbf1591?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1553882900-d5160061e498?w=1200&q=80&auto=format&fit=crop',
  ],
};

// Generic fallback gallery for unknown makes
const genericGallery = [
  'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=1200&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1200&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?w=1200&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1502877338535-766e1452684a?w=1200&q=80&auto=format&fit=crop',
];

/**
 * Get gallery of images for a vehicle.
 * Returns array of 3-4 images for carousel/gallery display
 */
export function getVehicleGallery(make) {
  const makeKey = (make || '').toLowerCase().trim();
  return makeGalleries[makeKey] || genericGallery;
}

/**
 * Get the first/primary image for a vehicle (for cards).
 * Equivalent to getVehicleImage() in legacy code
 */
export function getVehicleImage(make, model, size = 'card') {
  const gallery = getVehicleGallery(make);
  return gallery[0];
}

/**
 * Brand gradient colors for overlay effects
 */
export const brandGradients = {
  Toyota: 'from-red-600/80 to-rose-800/80',
  Honda: 'from-blue-600/80 to-blue-900/80',
  Tesla: 'from-gray-800/80 to-gray-950/80',
  Ford: 'from-blue-700/80 to-indigo-900/80',
  BMW: 'from-sky-600/80 to-blue-800/80',
  Chevrolet: 'from-amber-600/80 to-yellow-800/80',
  Mazda: 'from-red-700/80 to-red-950/80',
  Nissan: 'from-gray-700/80 to-gray-900/80',
  Mercedes: 'from-gray-800/80 to-slate-950/80',
  Audi: 'from-gray-900/80 to-black/80',
  Porsche: 'from-red-800/80 to-gray-900/80',
};

export function getBrandGradient(make) {
  return brandGradients[make] || 'from-indigo-700/80 to-purple-900/80';
}
