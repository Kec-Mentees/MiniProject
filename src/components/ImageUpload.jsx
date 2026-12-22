import { useRef, useState } from 'react';
import { FiUploadCloud, FiTrash2, FiRefreshCw, FiAlertCircle } from 'react-icons/fi';
import {
  isCloudinaryConfigured,
  openCloudinaryPhotoWidget,
  uploadProblemPhoto,
} from '../utils/cloudinary';

export default function ImageUpload({
  value = '',
  onChange,
  onMetaChange,
  onBlur,
  onUploadingChange,
}) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [lastFile, setLastFile] = useState(null);

  const setBusy = (state) => {
    setUploading(state);
    onUploadingChange?.(state);
  };

  const processFile = async (file) => {
    if (!file) return;
    setLastFile(file);
    setUploadError('');
    setBusy(true);
    try {
      const result = await uploadProblemPhoto(file);
      onChange?.(result.url);
      onMetaChange?.({
        publicId: result.publicId,
        originalName: result.originalName,
        mimeType: result.mimeType,
        sizeBytes: result.sizeBytes,
      });
      onBlur?.();
    } catch (err) {
      setUploadError(err.message || 'Photo upload failed. Please retry.');
      onBlur?.();
    } finally {
      setBusy(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
    e.target.value = '';
  };

  const handleWidgetUpload = async () => {
    setUploadError('');
    setBusy(true);
    try {
      const result = await openCloudinaryPhotoWidget();
      onChange?.(result.url);
      onMetaChange?.({
        publicId: result.publicId,
        originalName: result.originalName,
        mimeType: result.mimeType,
        sizeBytes: result.sizeBytes,
      });
      onBlur?.();
    } catch (err) {
      setUploadError(err.message || 'Upload failed. Please retry.');
    } finally {
      setBusy(false);
    }
  };

  const handleRetry = () => {
    if (lastFile) {
      processFile(lastFile);
    } else {
      inputRef.current?.click();
    }
  };

  const handleRemove = () => {
    setUploadError('');
    setLastFile(null);
    onChange?.('');
    onMetaChange?.(null);
    onBlur?.();
  };

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="hidden"
      />

      {uploading ? (
        <div className="border-2 border-dashed border-blue-300 bg-blue-50/50 rounded-xl p-8 flex flex-col items-center justify-center text-center">
          <div className="w-8 h-8 border-4 border-blue-200 border-t-[#2563EB] rounded-full animate-spin mb-3" />
          <p className="text-sm font-medium text-slate-700">Uploading photo...</p>
          <p className="text-xs text-slate-500 mt-1">
            {isCloudinaryConfigured() ? 'Sending to Cloudinary' : 'Optimizing photo upload'}
          </p>
        </div>
      ) : value ? (
        <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
          <div className="relative aspect-[16/9] max-h-72 w-full bg-slate-100">
            <img src={value} alt="Uploaded problem preview" className="w-full h-full object-contain" />
          </div>
          <div className="p-3 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#16A34A]">Photo attached</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-300 text-slate-700 hover:bg-slate-50"
              >
                <FiRefreshCw className="w-3.5 h-3.5" />
                Replace
              </button>
              <button
                type="button"
                onClick={handleRemove}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-red-200 text-red-700 bg-red-50 hover:bg-red-100"
              >
                <FiTrash2 className="w-3.5 h-3.5" />
                Remove
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="border-2 border-dashed border-slate-300 hover:border-[#2563EB] transition-colors rounded-xl p-6 text-center bg-slate-50/70">
          <FiUploadCloud className="w-10 h-10 text-slate-400 mx-auto mb-2" />
          <p className="text-sm font-medium text-slate-700">Upload a clear photo of the civic problem</p>
          <p className="text-xs text-slate-500 mt-1">JPG, PNG, or WEBP only • Max 5 MB</p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-[#2563EB] text-white hover:bg-blue-700"
            >
              Choose Photo
            </button>
            {isCloudinaryConfigured() && (
              <button
                type="button"
                onClick={handleWidgetUpload}
                className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
              >
                Use Cloudinary Widget
              </button>
            )}
          </div>
        </div>
      )}

      {uploadError && (
        <div className="flex items-center justify-between gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
          <span className="flex items-center gap-1.5">
            <FiAlertCircle className="w-4 h-4 shrink-0" />
            {uploadError}
          </span>
          <button
            type="button"
            onClick={handleRetry}
            className="px-2.5 py-1 rounded bg-white border border-red-300 font-semibold text-red-700 hover:bg-red-100 shrink-0"
          >
            Retry
          </button>
        </div>
      )}
    </div>
  );
}
