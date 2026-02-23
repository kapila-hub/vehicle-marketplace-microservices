import { describe, it, expect } from 'vitest';
import { getVehicleGallery, getBrandGradient, brandGradients } from './vehicleImages';

describe('vehicleImages', () => {
  describe('getVehicleGallery', () => {
    it('should return array of images for each make', () => {
      const makes = ['Toyota', 'Honda', 'Ford', 'BMW', 'Mercedes'];
      
      makes.forEach(make => {
        const gallery = getVehicleGallery(make);
        expect(Array.isArray(gallery)).toBe(true);
        expect(gallery.length).toBeGreaterThan(0);
      });
    });

    it('should handle case-insensitive input', () => {
      const gallery1 = getVehicleGallery('toyota');
      const gallery2 = getVehicleGallery('TOYOTA');
      const gallery3 = getVehicleGallery('Toyota');

      expect(gallery1.length).toBeGreaterThan(0);
      expect(gallery2.length).toBeGreaterThan(0);
      expect(gallery3.length).toBeGreaterThan(0);
    });

    it('should return generic gallery for unknown make', () => {
      const gallery = getVehicleGallery('UnknownBrand123');
      expect(Array.isArray(gallery)).toBe(true);
      expect(gallery.length).toBeGreaterThan(0);
    });

    it('should return gallery with valid image URLs', () => {
      const gallery = getVehicleGallery('Tesla');
      
      gallery.forEach(url => {
        expect(typeof url).toBe('string');
        expect(url.length).toBeGreaterThan(0);
        expect(url.includes('http')).toBe(true);
      });
    });

    it('each make should have at least 3 images', () => {
      const makes = ['Toyota', 'Honda', 'Ford', 'BMW', 'Audi'];
      
      makes.forEach(make => {
        const gallery = getVehicleGallery(make);
        expect(gallery.length).toBeGreaterThanOrEqual(3);
      });
    });

    it('gallery images should include width optimization parameters', () => {
      const gallery = getVehicleGallery('Nissan');
      
      gallery.forEach(url => {
        // Check for quality optimization parameters (Unsplash format)
        expect(url).toMatch(/[?&]w=\d+/); // width parameter
        expect(url).toMatch(/[?&]q=\d+/); // quality parameter
      });
    });

    it('should handle whitespace in input', () => {
      const gallery1 = getVehicleGallery('  Toyota  ');
      const gallery2 = getVehicleGallery('Toyota');
      
      expect(gallery1.length).toEqual(gallery2.length);
    });
  });

  describe('getBrandGradient', () => {
    it('should return valid gradient string for each brand', () => {
      const brands = ['Toyota', 'Honda', 'Tesla', 'Ford', 'BMW'];
      
      brands.forEach(brand => {
        const gradient = getBrandGradient(brand);
        expect(typeof gradient).toBe('string');
        expect(gradient.length).toBeGreaterThan(0);
        // Tailwind gradient format: from-color/opacity to-color/opacity
        expect(gradient).toMatch(/from-/);
        expect(gradient).toMatch(/to-/);
      });
    });

    it('should return default gradient for unknown brand', () => {
      const gradient = getBrandGradient('UnknownBrand');
      expect(typeof gradient).toBe('string');
      expect(gradient).toMatch(/from-/); // Should have default gradient
    });

    it('should include opacity values in gradients', () => {
      const gradient = getBrandGradient('Mercedes');
      // Should have opacity like: from-gray-800/80
      expect(gradient).toMatch(/\/\d+/);
    });

    it('all gradient values should respect brandGradients mapping', () => {
      Object.entries(brandGradients).forEach(([brand, gradient]) => {
        const retrieved = getBrandGradient(brand);
        expect(retrieved).toBe(gradient);
      });
    });
  });

  describe('brandGradients export', () => {
    it('should export brandGradients object', () => {
      expect(typeof brandGradients).toBe('object');
      expect(brandGradients).not.toBeNull();
    });

    it('should contain gradients for all major brands', () => {
      const expectedBrands = [
        'Toyota', 'Honda', 'Tesla', 'Ford', 'BMW',
        'Chevrolet', 'Mazda', 'Nissan', 'Mercedes', 'Audi'
      ];
      
      expectedBrands.forEach(brand => {
        expect(brandGradients).toHaveProperty(brand);
        expect(typeof brandGradients[brand]).toBe('string');
      });
    });

    it('all gradient values should use Tailwind classes', () => {
      Object.values(brandGradients).forEach(gradient => {
        // Should contain Tailwind color classes
        expect(gradient).toMatch(/from-|to-/);
        // Should contain color names like red, blue, gray, etc
        expect(gradient).toMatch(/(red|blue|gray|green|amber|sky|slate|indigo|purple|yellow)/);
      });
    });
  });

  describe('URL consistency', () => {
    it('should use HTTPS URLs for security', () => {
      const gallery = getVehicleGallery('Ford');
      gallery.forEach(url => {
        expect(url.startsWith('https://')).toBe(true);
      });
    });

    it('should not have duplicate URLs in same gallery', () => {
      const gallery = getVehicleGallery('Chevrolet');
      const uniqueUrls = new Set(gallery);
      expect(uniqueUrls.size).toBe(gallery.length);
    });

    it('gallery URLs should be different from other makes', () => {
      const toyotaGallery = getVehicleGallery('Toyota');
      const hondaGallery = getVehicleGallery('Honda');
      
      const toyotaUrls = new Set(toyotaGallery);
      const hondaUrls = new Set(hondaGallery);
      
      // At least some images should be different
      let differentCount = 0;
      hondaUrls.forEach(url => {
        if (!toyotaUrls.has(url)) differentCount++;
      });
      
      expect(differentCount).toBeGreaterThan(0);
    });
  });

  describe('edge cases', () => {
    it('should handle empty string input', () => {
      const gallery = getVehicleGallery('');
      expect(Array.isArray(gallery)).toBe(true);
      // Should return generic gallery
      expect(gallery.length).toBeGreaterThan(0);
    });

    it('should handle null/undefined gracefully', () => {
      // These might fail or return generic gallery - just ensure no crash
      expect(() => {
        getVehicleGallery(null);
      }).not.toThrow();
      
      expect(() => {
        getVehicleGallery(undefined);
      }).not.toThrow();
    });

    it('should handle special characters in brand name', () => {
      expect(() => {
        getVehicleGallery('Brand@#$%');
      }).not.toThrow();
    });
  });
});
