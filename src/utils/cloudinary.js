import { api } from './api';
import { validatePhotoFile, validateProjectFile } from './validators';

/**
 * Cloudinary upload helper.
 * Priority:
 *   1. Direct unsigned frontend upload if VITE_CLOUDINARY_CLOUD_NAME + VITE_CLOUDINARY_UPLOAD_PRESET are set.
 *      (Never put API secrets in VITE_ variables.)
 *   2. Backend signed upload proxy (/api/v1/uploads/*) when configured with backend-only Cloudinary secrets.
 *   3. Local compressed preview fallback for photos when Cloudinary is not configured.
 */
export const CLOUDINARY_CLOUD_NAME = import.meta.env?.VITE_CLOUDINARY_CLOUD_NAME || '';
export const CLOUDINARY_UPLOAD_PRESET = import.meta.env?.VITE_CLOUDINARY_UPLOAD_PRESET || '';

export function isCloudinaryConfigured() {
  return Boolean(CLOUDINARY_CLOUD_NAME && CLOUDINARY_UPLOAD_PRESET);
}

let widgetScriptPromise = null;

export function loadCloudinaryWidgetScript() {
  if (typeof window === 'undefined') return Promise.reject(new Error('Window unavailable'));
  if (window.cloudinary) return Promise.resolve(window.cloudinary);
  if (widgetScriptPromise) return widgetScriptPromise;

  widgetScriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-cloudinary-widget="true"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(window.cloudinary));
      existing.addEventListener('error', () => reject(new Error('Failed to load Cloudinary widget')));
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://upload-widget.cloudinary.com/global/all.js';
    script.async = true;
    script.dataset.cloudinaryWidget = 'true';
    script.onload = () => {
      if (window.cloudinary) resolve(window.cloudinary);
      else reject(new Error('Cloudinary widget unavailable after load'));
    };
    script.onerror = () => reject(new Error('Could not load Cloudinary upload widget'));
    document.body.appendChild(script);
  });

  return widgetScriptPromise;
}

export async function openCloudinaryPhotoWidget() {
  if (!isCloudinaryConfigured()) {
    throw new Error('Cloudinary unsigned preset is not configured');
  }
  const cloudinary = await loadCloudinaryWidgetScript();
  return new Promise((resolve, reject) => {
    const widget = cloudinary.createUploadWidget(
      {
        cloudName: CLOUDINARY_CLOUD_NAME,
        uploadPreset: CLOUDINARY_UPLOAD_PRESET,
        sources: ['local', 'camera'],
        multiple: false,
        maxFileSize: 5 * 1024 * 1024,
        clientAllowedFormats: ['jpg', 'jpeg', 'png', 'webp'],
        resourceType: 'image',
      },
      (error, result) => {
        if (error) {
          reject(new Error(error.message || 'Cloudinary upload failed'));
          return;
        }
        if (result && result.event === 'success') {
          resolve({
            url: result.info.secure_url,
            publicId: result.info.public_id || null,
            originalName: result.info.original_filename || null,
            mimeType: result.info.format ? `image/${result.info.format}` : null,
            sizeBytes: result.info.bytes || null,
            mode: 'cloudinary',
          });
        }
      }
    );
    widget.open();
  });
}

export function compressImageToDataUrl(file, maxWidth = 840, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const errorMsg = validatePhotoFile(file);
    if (errorMsg) {
      reject(new Error(errorMsg));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          let { width, height } = img;
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/jpeg', quality);
          resolve(dataUrl);
        } catch {
          reject(new Error('Failed to process image'));
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export async function uploadProblemPhoto(file) {
  const err = validatePhotoFile(file);
  if (err) throw new Error(err);

  if (isCloudinaryConfigured()) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
      { method: 'POST', body: formData }
    );
    if (!res.ok) {
      throw new Error('Cloudinary photo upload failed. Please try again.');
    }
    const data = await res.json();
    return {
      url: data.secure_url,
      publicId: data.public_id || null,
      originalName: file.name,
      mimeType: file.type,
      sizeBytes: file.size,
      mode: 'cloudinary',
    };
  }

  try {
    const cfg = await api.getUploadConfig();
    if (cfg?.backendUploadEnabled) {
      return await api.uploadPhotoToBackend(file);
    }
  } catch {
    // Fall back to compressed local preview URL when Cloudinary is not configured
  }

  const dataUrl = await compressImageToDataUrl(file);
  return {
    url: dataUrl,
    publicId: null,
    originalName: file.name,
    mimeType: file.type,
    sizeBytes: file.size,
    mode: 'local-preview',
  };
}

export async function uploadProjectFile(file) {
  const err = validateProjectFile(file);
  if (err) throw new Error(err);

  if (isCloudinaryConfigured()) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/raw/upload`,
      { method: 'POST', body: formData }
    );
    if (!res.ok) {
      throw new Error(
        'Cloudinary file upload failed. Ensure PDF/ZIP delivery is enabled in Cloudinary security settings.'
      );
    }
    const data = await res.json();
    return {
      fileUrl: data.secure_url,
      publicId: data.public_id || null,
      originalName: file.name,
      mimeType: file.type,
      sizeBytes: file.size,
      mode: 'cloudinary',
    };
  }

  try {
    const cfg = await api.getUploadConfig();
    if (cfg?.backendUploadEnabled) {
      const uploaded = await api.uploadProjectFileToBackend(file);
      return {
        fileUrl: uploaded.url,
        publicId: uploaded.publicId,
        originalName: uploaded.originalName,
        mimeType: uploaded.mimeType,
        sizeBytes: uploaded.sizeBytes,
        mode: 'cloudinary',
      };
    }
  } catch (uploadErr) {
    throw new Error(
      uploadErr?.message ||
        'Cloudinary upload is not configured. Please provide an HTTPS project link instead.'
    );
  }

  throw new Error(
    'File uploads require Cloudinary configuration. Please provide an HTTPS project link (e.g. GitHub or Drive) or configure Cloudinary.'
  );
}
