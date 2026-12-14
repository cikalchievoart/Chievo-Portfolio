/**
 * Client-Side Image to WebP Optimizer
 * Converts PNG, JPG, JPEG, and BMP to high-performance WebP before upload.
 */

export async function convertToWebP(
  file: File,
  quality = 0.85,
  maxWidth = 1920,
  maxHeight = 1080
): Promise<File> {
  // If already WebP or SVG, no conversion needed
  if (file.type === 'image/webp' || file.type === 'image/svg+xml') {
    return file;
  }

  // Only convert standard raster images
  if (!file.type.startsWith('image/')) {
    return file;
  }

  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      // Calculate scaled dimensions while preserving aspect ratio
      let { width, height } = img;
      if (width > maxWidth || height > maxHeight) {
        const ratio = Math.min(maxWidth / width, maxHeight / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }

      // Draw onto canvas
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file); // Fallback to original file
        return;
      }

      // High quality image smoothing
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, width, height);

      // Export to WebP Blob
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file); // Fallback
            return;
          }

          // Generate new .webp filename
          const originalName = file.name.replace(/\.[^/.]+$/, '');
          const webpName = `${originalName}.webp`;

          const webpFile = new File([blob], webpName, {
            type: 'image/webp',
            lastModified: Date.now(),
          });

          resolve(webpFile);
        },
        'image/webp',
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file); // Fallback to original file on error
    };

    img.src = objectUrl;
  });
}
