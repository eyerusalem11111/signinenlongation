import {
  uploadBinaryFileToServer,
  uploadDocumentDataUrlToServer,
  type ServerUploadOptions,
} from './documentVaultDb';

/**
 * Uploads a Base64 data: URL to the centralized server storage endpoint (/api/upload or WordPress /wp-json/adortutorial/v1/upload)
 * and returns the persistent remote URL.
 */
export async function uploadDataUrlToServer(
  dataUrl: string,
  fileNameHint?: string,
  options?: ServerUploadOptions
): Promise<string> {
  if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:')) {
    return dataUrl;
  }
  if (typeof window === 'undefined') {
    return dataUrl;
  }
  return uploadDocumentDataUrlToServer(dataUrl, fileNameHint, options);
}

/**
 * Compresses an image file into a compact binary JPEG Blob (or uploads non-image files directly)
 * and streams it to centralized server storage without blocking the main thread with Base64 FileReader.
 */
export async function compressFileToDataUrl(
  file: File,
  maxWidth = 800,
  maxHeight = 800,
  quality = 0.75,
  uploadOptions?: ServerUploadOptions
): Promise<string> {
  const buildScopedFileName = (rawName: string, forceExt?: string): string => {
    const cleanOrig = (rawName || 'photo.jpg').replace(/\.[^.]+$/, '') + (forceExt ? `.${forceExt}` : '');
    const ext = forceExt || ((rawName || '').match(/\.([a-zA-Z0-9]+)$/)?.[1] || 'jpg');
    const slug = (uploadOptions?.entityId || uploadOptions?.email || '').trim().replace(/[^a-zA-Z0-9_-]/g, '_');
    if (slug) {
      const rolePrefix = (uploadOptions?.role || 'tutor').replace(/[^a-zA-Z0-9_-]/g, '');
      const rand = Math.random().toString(36).slice(2, 6);
      return `${rolePrefix}-${slug}-${Date.now()}-${rand}.${ext}`;
    }
    return forceExt ? cleanOrig : rawName;
  };

  if (!file.type.startsWith('image/')) {
    const uploaded = await uploadBinaryFileToServer(file, buildScopedFileName(file.name), uploadOptions);
    return uploaded.url;
  }

  const objectUrl = typeof URL !== 'undefined' && URL.createObjectURL ? URL.createObjectURL(file) : '';
  if (!objectUrl) {
    const uploaded = await uploadBinaryFileToServer(file, buildScopedFileName(file.name), uploadOptions);
    return uploaded.url;
  }

  try {
    const compressedResult = await new Promise<{ blob: Blob | null; fallbackDataUrl: string }>((resolve) => {
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > maxWidth || height > maxHeight) {
          if (width > height) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          } else {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ blob: file, fallbackDataUrl: objectUrl });
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        const fallbackDataUrl = canvas.toDataURL('image/jpeg', quality);
        if (typeof canvas.toBlob === 'function') {
          canvas.toBlob(
            (blob) => {
              resolve({ blob: blob || file, fallbackDataUrl });
            },
            'image/jpeg',
            quality
          );
        } else {
          resolve({ blob: null, fallbackDataUrl });
        }
      };

      img.onerror = () => resolve({ blob: file, fallbackDataUrl: objectUrl });
      img.src = objectUrl;
    });

    const targetFileName = buildScopedFileName(file.name || 'photo.jpg', 'jpg');
    if (compressedResult.blob) {
      const uploaded = await uploadBinaryFileToServer(compressedResult.blob, targetFileName, uploadOptions);
      if (uploaded.url && !uploaded.url.startsWith('blob:')) {
        return uploaded.url;
      }
    }

    if (compressedResult.fallbackDataUrl.startsWith('data:')) {
      return uploadDataUrlToServer(compressedResult.fallbackDataUrl, targetFileName, uploadOptions);
    }
    return compressedResult.fallbackDataUrl;
  } finally {
    try {
      URL.revokeObjectURL(objectUrl);
    } catch {}
  }
}

