const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_EXTENSIONS = /\.(jpe?g|png|webp)$/i;

export const MAX_RAW_FILE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_ENCODED_DATA_URL_BYTES = 250 * 1024; // 250 KB encoded Data URL limit
export const TARGET_BINARY_BYTES = 150 * 1024; // 100–150 KB target binary size
export const MAX_IMAGE_DIMENSION = 800;

function utf8ByteLength(str) {
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(str).length;
  }
  return str.length;
}

function estimateBinaryBytesFromDataUrl(dataUrl) {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) return 0;
  const base64 = dataUrl.slice(commaIdx + 1);
  const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
  return Math.floor((base64.length * 3) / 4) - padding;
}

function loadImageElement(srcUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Unable to read the selected image file.'));
    img.src = srcUrl;
  });
}

function encodeCanvas(canvas, quality) {
  let dataUrl = canvas.toDataURL('image/webp', quality);
  if (!dataUrl.startsWith('data:image/webp')) {
    dataUrl = canvas.toDataURL('image/jpeg', quality);
  }
  return dataUrl;
}

/**
 * Compresses and resizes a vehicle image file in the browser into a WebP (or JPEG fallback)
 * Base64 Data URL suitable for Firestore storage.
 */
export async function compressVehicleImageToDataUrl(file, options = {}) {
  if (!file) {
    throw new Error('Please choose an image file to upload.');
  }

  const mime = String(file.type || '').toLowerCase();
  const hasAllowedMime = ALLOWED_MIME_TYPES.has(mime);
  const hasAllowedExt = !mime && ALLOWED_EXTENSIONS.test(String(file.name || ''));
  if (!hasAllowedMime && !hasAllowedExt) {
    throw new Error('Unsupported file type. Please select a JPG, JPEG, PNG, or WEBP image.');
  }

  const maxRawBytes = options.maxRawBytes ?? MAX_RAW_FILE_BYTES;
  if (file.size > maxRawBytes) {
    throw new Error('Image file is too large. Please select an image smaller than 10 MB.');
  }

  const maxDim = options.maxWidth ?? MAX_IMAGE_DIMENSION;
  const maxHeight = options.maxHeight ?? MAX_IMAGE_DIMENSION;
  const targetBinaryBytes = options.targetBinaryBytes ?? TARGET_BINARY_BYTES;
  const maxDataUrlBytes = options.maxDataUrlBytes ?? MAX_ENCODED_DATA_URL_BYTES;

  const objectUrl = URL.createObjectURL(file);
  const canvas = document.createElement('canvas');

  try {
    const img = await loadImageElement(objectUrl);
    const naturalW = img.naturalWidth || img.width;
    const naturalH = img.naturalHeight || img.height;

    if (!naturalW || !naturalH) {
      throw new Error('The selected image appears to be empty or corrupted.');
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Browser canvas is unavailable for image compression.');
    }

    const dimensionCaps = [
      { w: maxDim, h: maxHeight },
      { w: Math.min(maxDim, 640), h: Math.min(maxHeight, 640) },
      { w: Math.min(maxDim, 512), h: Math.min(maxHeight, 512) },
    ];
    const qualities = [0.82, 0.72, 0.62, 0.52, 0.42];

    let bestCandidate = null;

    for (const cap of dimensionCaps) {
      const scale = Math.min(1, cap.w / naturalW, cap.h / naturalH);
      const targetW = Math.max(1, Math.round(naturalW * scale));
      const targetH = Math.max(1, Math.round(naturalH * scale));

      canvas.width = targetW;
      canvas.height = targetH;
      ctx.clearRect(0, 0, targetW, targetH);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, targetW, targetH);

      for (const q of qualities) {
        const dataUrl = encodeCanvas(canvas, q);
        const dataUrlBytes = utf8ByteLength(dataUrl);
        const binaryBytes = estimateBinaryBytesFromDataUrl(dataUrl);

        if (
          !bestCandidate ||
          dataUrlBytes < bestCandidate.dataUrlBytes
        ) {
          bestCandidate = {
            dataUrl,
            width: targetW,
            height: targetH,
            byteSize: binaryBytes,
            dataUrlBytes,
          };
        }

        if (binaryBytes <= targetBinaryBytes && dataUrlBytes <= maxDataUrlBytes) {
          return {
            dataUrl,
            width: targetW,
            height: targetH,
            byteSize: binaryBytes,
          };
        }
      }
    }

    if (bestCandidate && bestCandidate.dataUrlBytes <= maxDataUrlBytes) {
      return {
        dataUrl: bestCandidate.dataUrl,
        width: bestCandidate.width,
        height: bestCandidate.height,
        byteSize: bestCandidate.byteSize,
      };
    }

    throw new Error(
      'Unable to compress this image below the 250 KB limit. Please choose a simpler or smaller image.'
    );
  } finally {
    URL.revokeObjectURL(objectUrl);
    canvas.width = 0;
    canvas.height = 0;
  }
}
