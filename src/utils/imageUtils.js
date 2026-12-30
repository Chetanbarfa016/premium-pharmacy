import { PHARMACY_MEDIA_BUCKET, supabase } from '../lib/supabaseClient';

/**
 * Client-side image helper for Admin Panel uploads.
 * Resizes and compresses images via <canvas> so uploads are fast and lightweight.
 */
export function processImageFile(file, { maxWidth = 1200, maxHeight = 900, quality = 0.82 } = {}) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('Please select a valid image file (PNG, JPG, WebP, SVG).'));
      return;
    }

    if (file.type === 'image/svg+xml' && file.size <= 150 * 1024) {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Could not read SVG file.'));
      reader.readAsDataURL(file);
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported or corrupted image file.'));
      img.onload = () => {
        let { width, height } = img;
        const ratio = Math.min(maxWidth / width, maxHeight / height, 1);
        width = Math.max(1, Math.round(width * ratio));
        height = Math.max(1, Math.round(height * ratio));

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);

        const usePng = file.type === 'image/png' && maxWidth <= 512;
        const mime = usePng ? 'image/png' : 'image/jpeg';
        const dataUrl = canvas.toDataURL(mime, quality);
        resolve(dataUrl);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function dataUrlToBlob(dataUrl) {
  const [header, base64] = dataUrl.split(',');
  const mimeMatch = header.match(/data:([^;]+);/);
  const mime = mimeMatch?.[1] || 'image/jpeg';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return { blob: new Blob([bytes], { type: mime }), mime };
}

/**
 * Compresses image and uploads to Supabase Storage bucket (`pharmacy-media`).
 * Returns public cloud URL so all devices/mobiles load the uploaded photo.
 * Falls back to compressed Data URL if Storage is not yet initialized.
 */
export async function uploadPharmacyImage(file, folder = 'general', options = {}) {
  const dataUrl = await processImageFile(file, options);
  if (!supabase) return dataUrl;

  try {
    const { blob, mime } = dataUrlToBlob(dataUrl);
    const ext = mime === 'image/png' ? 'png' : mime === 'image/svg+xml' ? 'svg' : 'jpg';
    const filePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from(PHARMACY_MEDIA_BUCKET)
      .upload(filePath, blob, {
        contentType: mime,
        cacheControl: '31536000',
        upsert: true,
      });

    if (uploadError) {
      return dataUrl;
    }

    const { data } = supabase.storage.from(PHARMACY_MEDIA_BUCKET).getPublicUrl(filePath);
    return data?.publicUrl || dataUrl;
  } catch {
    return dataUrl;
  }
}
