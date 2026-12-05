/**
 * Compresses raster images in the browser via Canvas so uploads stay fast and compact
 * inside Neon PostgreSQL rows and well under Vercel's serverless request limit.
 */
export function compressImageToDataUrl(file, { maxDim = 1000, quality = 0.82 } = {}) {
  return new Promise((resolve, reject) => {
    if (!file) return reject(new Error('No file selected.'));

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read selected file.'));
    reader.onload = (event) => {
      const rawData = event.target?.result;
      if (typeof rawData !== 'string') {
        return reject(new Error('Unsupported file content.'));
      }

      if (!file.type?.startsWith('image/') || file.type.includes('svg')) {
        return resolve(rawData);
      }

      const img = new Image();
      img.onerror = () => resolve(rawData);
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(rawData);
        ctx.drawImage(img, 0, 0, width, height);

        const outputType = file.type.includes('png') ? 'image/webp' : 'image/jpeg';
        let compressed = canvas.toDataURL(outputType, quality);
        if (outputType === 'image/webp' && !compressed.startsWith('data:image/webp')) {
          compressed = canvas.toDataURL('image/png');
        }
        resolve(compressed);
      };
      img.src = rawData;
    };
    reader.readAsDataURL(file);
  });
}
