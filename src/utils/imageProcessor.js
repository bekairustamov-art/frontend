/**
 * Image Processing Utility for Product Images
 * Handles resizing, compression, and WebP conversion
 */

/**
 * Validates if image is square (1:1 aspect ratio)
 * @param {File} file - Image file to validate
 * @returns {Promise<boolean>} - True if square, false otherwise
 */
export const validateSquareImage = (file) => {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const isSquare = Math.abs(img.width - img.height) / Math.max(img.width, img.height) < 0.05;
      resolve(isSquare);
    };
    img.onerror = () => resolve(false);
    img.src = URL.createObjectURL(file);
  });
};

/**
 * Resizes image to specified dimensions and converts to WebP
 * @param {File} file - Original image file
 * @param {number} size - Target size in pixels (square)
 * @param {number} quality - WebP quality (0-1)
 * @returns {Promise<Blob>} - Processed image blob
 */
export const resizeAndCompressImage = (file, size, quality) => {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      // Calculate cropping dimensions for square
      const minSide = Math.min(img.width, img.height);
      const startX = (img.width - minSide) / 2;
      const startY = (img.height - minSide) / 2;

      // Set canvas to target size
      canvas.width = size;
      canvas.height = size;

      // Draw and resize image
      ctx.drawImage(
        img,
        startX, startY, minSide, minSide, // Source rectangle
        0, 0, size, size // Destination rectangle
      );

      // Convert to WebP
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('Failed to compress image'));
          }
        },
        'image/webp',
        quality
      );
    };

    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = URL.createObjectURL(file);
  });
};

/**
 * Creates thumbnail image (400x400, WebP, 80% quality)
 * @param {File} file - Original image file
 * @returns {Promise<Blob>} - Thumbnail blob
 */
export const createThumbnail = (file) => {
  return resizeAndCompressImage(file, 400, 0.8);
};

/**
 * Creates detail image (800x800, WebP, 85% quality)
 * @param {File} file - Original image file
 * @returns {Promise<Blob>} - Detail image blob
 */
export const createDetailImage = (file) => {
  return resizeAndCompressImage(file, 800, 0.85);
};

/**
 * Processes product image for upload
 * @param {File} file - Original image file
 * @returns {Promise<{thumbnail: Blob, detail: Blob, isValid: boolean, error?: string}>}
 */
export const processProductImage = async (file) => {
  try {
    // Validate square aspect ratio
    const isSquare = await validateSquareImage(file);
    if (!isSquare) {
      return {
        thumbnail: null,
        detail: null,
        isValid: false,
        error: 'Image must be square (1:1 aspect ratio). Please crop your image to a square before uploading.'
      };
    }

    // Process both sizes
    const [thumbnail, detail] = await Promise.all([
      createThumbnail(file),
      createDetailImage(file)
    ]);

    return {
      thumbnail,
      detail,
      isValid: true
    };
  } catch (error) {
    return {
      thumbnail: null,
      detail: null,
      isValid: false,
      error: `Failed to process image: ${error.message}`
    };
  }
};

/**
 * Validates image file type and size
 * @param {File} file - Image file to validate
 * @returns {boolean} - True if valid
 */
export const validateImageFile = (file) => {
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  const maxSize = 10 * 1024 * 1024; // 10MB

  if (!validTypes.includes(file.type)) {
    return false;
  }

  if (file.size > maxSize) {
    return false;
  }

  return true;
};

/**
 * Gets image file validation error message
 * @param {File} file - Image file
 * @returns {string|null} - Error message or null if valid
 */
export const getImageValidationError = (file) => {
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  const maxSize = 10 * 1024 * 1024; // 10MB

  if (!validTypes.includes(file.type)) {
    return 'Please select a valid image file (JPEG, PNG, or WebP)';
  }

  if (file.size > maxSize) {
    return 'Image file size must be less than 10MB';
  }

  return null;
};
