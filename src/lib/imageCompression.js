/**
 * Browser image compression, alpha preservation, and border flood-fill studio background removal
 * so product/athlete uploads integrate seamlessly into Stadium Dark cards and 3D Runway slots.
 */

function canvasToOptimizedDataUrl(canvas, { preserveAlpha = false, quality = 0.86 } = {}) {
  const targetType = preserveAlpha ? 'image/webp' : 'image/jpeg';
  let result = canvas.toDataURL(targetType, quality);
  if (preserveAlpha && !result.startsWith('data:image/webp')) {
    result = canvas.toDataURL('image/png');
  }
  return result;
}

function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (!src.startsWith('data:') && !src.startsWith('blob:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not load image pixels (external CORS blocked). Upload file directly to strip background.'));
    img.src = src;
  });
}

function hasExistingAlpha(data, width, height) {
  const step = Math.max(1, Math.floor((width * height) / 4000));
  for (let i = 0; i < width * height; i += step) {
    if (data[i * 4 + 3] < 245) return true;
  }
  return false;
}

function detectBorderBackground(data, width, height) {
  const samples = [];
  const stepX = Math.max(1, Math.floor(width / 120));
  const stepY = Math.max(1, Math.floor(height / 120));

  for (let x = 0; x < width; x += stepX) {
    samples.push(x * 4);
    samples.push(((height - 1) * width + x) * 4);
  }
  for (let y = 0; y < height; y += stepY) {
    samples.push((y * width) * 4);
    samples.push((y * width + width - 1) * 4);
  }

  // Bucket samples to find dominant border studio color
  const buckets = new Map();
  for (const idx of samples) {
    if (data[idx + 3] < 200) continue;
    const key = `${data[idx] >> 4},${data[idx + 1] >> 4},${data[idx + 2] >> 4}`;
    buckets.set(key, (buckets.get(key) || 0) + 1);
  }
  if (!buckets.size) return null;

  let bestKey = '';
  let bestCount = 0;
  for (const [k, c] of buckets.entries()) {
    if (c > bestCount) {
      bestCount = c;
      bestKey = k;
    }
  }

  const [br, bg, bb] = bestKey.split(',').map((n) => (Number(n) << 4) + 8);
  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  let closeCount = 0;

  for (const idx of samples) {
    const dr = data[idx] - br;
    const dg = data[idx + 1] - bg;
    const db = data[idx + 2] - bb;
    if (Math.hypot(dr, dg, db) <= 42) {
      sumR += data[idx];
      sumG += data[idx + 1];
      sumB += data[idx + 2];
      closeCount++;
    }
  }

  const ratio = closeCount / Math.max(1, samples.length);
  if (!closeCount) return null;

  return {
    r: Math.round(sumR / closeCount),
    g: Math.round(sumG / closeCount),
    b: Math.round(sumB / closeCount),
    uniformRatio: ratio
  };
}

/**
 * Flood-fills solid studio background connected to outer edges, feathers 1px boundary,
 * and trims excess transparent margins so garments/athletes fill product cards cleanly.
 */
export async function removeSolidBackgroundFromDataUrl(
  src,
  { maxDim = 1000, tolerance = 42, onlyIfUniform = false, quality = 0.88 } = {}
) {
  const img = await loadImageElement(src);
  let width = img.naturalWidth || img.width;
  let height = img.naturalHeight || img.height;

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
  if (!ctx) return { dataUrl: src, applied: false, reason: 'canvas_unavailable' };

  ctx.drawImage(img, 0, 0, width, height);
  const imgData = ctx.getImageData(0, 0, width, height);
  const data = imgData.data;

  // Already transparent PNG/WebP -> keep existing cutout cleanly
  if (hasExistingAlpha(data, width, height)) {
    return {
      dataUrl: canvasToOptimizedDataUrl(canvas, { preserveAlpha: true, quality }),
      applied: false,
      reason: 'already_transparent'
    };
  }

  const bg = detectBorderBackground(data, width, height);
  if (!bg || (onlyIfUniform && bg.uniformRatio < 0.78)) {
    return {
      dataUrl: canvasToOptimizedDataUrl(canvas, { preserveAlpha: false, quality: 0.84 }),
      applied: false,
      reason: 'non_uniform_scene'
    };
  }

  const totalPixels = width * height;
  const visited = new Uint8Array(totalPixels);
  const removed = new Uint8Array(totalPixels);
  const queue = new Int32Array(totalPixels);
  let qHead = 0;
  let qTail = 0;

  const isBgColor = (idx, tol) => {
    const p = idx * 4;
    const dr = data[p] - bg.r;
    const dg = data[p + 1] - bg.g;
    const db = data[p + 2] - bg.b;
    return Math.hypot(dr, dg, db) <= tol;
  };

  const seed = (idx) => {
    if (!visited[idx] && isBgColor(idx, tolerance)) {
      visited[idx] = 1;
      queue[qTail++] = idx;
    }
  };

  for (let x = 0; x < width; x++) {
    seed(x);
    seed((height - 1) * width + x);
  }
  for (let y = 0; y < height; y++) {
    seed(y * width);
    seed(y * width + width - 1);
  }

  while (qHead < qTail) {
    const idx = queue[qHead++];
    removed[idx] = 1;
    data[idx * 4 + 3] = 0;

    const x = idx % width;
    const y = (idx - x) / width;
    const cp = idx * 4;

    const tryPush = (nx, ny) => {
      if (nx < 0 || nx >= width || ny < 0 || ny >= height) return;
      const nIdx = ny * width + nx;
      if (visited[nIdx]) return;
      if (!isBgColor(nIdx, tolerance)) return;
      const np = nIdx * 4;
      const stepDiff = Math.hypot(data[np] - data[cp], data[np + 1] - data[cp + 1], data[np + 2] - data[cp + 2]);
      if (stepDiff <= 28) {
        visited[nIdx] = 1;
        queue[qTail++] = nIdx;
      }
    };

    tryPush(x + 1, y);
    tryPush(x - 1, y);
    tryPush(x, y + 1);
    tryPush(x, y - 1);
  }

  // Require at least 8% of frame removed to consider this a valid cutout
  if (qTail < totalPixels * 0.08) {
    return {
      dataUrl: canvasToOptimizedDataUrl(canvas, { preserveAlpha: false, quality: 0.84 }),
      applied: false,
      reason: 'insufficient_background'
    };
  }

  // Soft 1px edge anti-aliasing & halo cleanup on pixels touching removed background
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      if (removed[idx]) continue;
      if (
        removed[idx - 1] ||
        removed[idx + 1] ||
        removed[idx - width] ||
        removed[idx + width]
      ) {
        const p = idx * 4;
        const d = Math.hypot(data[p] - bg.r, data[p + 1] - bg.g, data[p + 2] - bg.b);
        if (d < tolerance + 34) {
          const factor = Math.max(0, Math.min(1, (d - tolerance * 0.55) / 42));
          data[p + 3] = Math.round(data[p + 3] * factor);
        }
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);

  // Trim excessive transparent padding while retaining clean breathing space
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] > 10) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  let outputCanvas = canvas;
  if (maxX > minX && maxY > minY) {
    const pad = 12;
    const cx = Math.max(0, minX - pad);
    const cy = Math.max(0, minY - pad);
    const cw = Math.min(width - cx, maxX - cx + 1 + pad);
    const ch = Math.min(height - cy, maxY - cy + 1 + pad);
    if (cw > 20 && ch > 20) {
      outputCanvas = document.createElement('canvas');
      outputCanvas.width = cw;
      outputCanvas.height = ch;
      const octx = outputCanvas.getContext('2d');
      if (octx) {
        octx.drawImage(canvas, cx, cy, cw, ch, 0, 0, cw, ch);
      } else {
        outputCanvas = canvas;
      }
    }
  }

  return {
    dataUrl: canvasToOptimizedDataUrl(outputCanvas, { preserveAlpha: true, quality }),
    applied: true,
    reason: 'removed_solid_background'
  };
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    if (!file) return reject(new Error('No file selected.'));
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read selected file.'));
    reader.onload = (event) => {
      const rawData = event.target?.result;
      if (typeof rawData !== 'string') return reject(new Error('Unsupported file content.'));
      resolve(rawData);
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Compresses raster images in the browser via Canvas while preserving PNG/WebP alpha channels.
 */
export async function compressImageToDataUrl(file, { maxDim = 1000, quality = 0.85 } = {}) {
  const rawData = await readFileAsDataUrl(file);
  if (!file.type?.startsWith('image/') || file.type.includes('svg')) {
    return rawData;
  }

  try {
    const img = await loadImageElement(rawData);
    let width = img.naturalWidth || img.width;
    let height = img.naturalHeight || img.height;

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
    if (!ctx) return rawData;
    ctx.drawImage(img, 0, 0, width, height);

    const imgData = ctx.getImageData(0, 0, width, height);
    const keepAlpha =
      file.type.includes('png') ||
      file.type.includes('webp') ||
      hasExistingAlpha(imgData.data, width, height);

    return canvasToOptimizedDataUrl(canvas, { preserveAlpha: keepAlpha, quality });
  } catch {
    return rawData;
  }
}
