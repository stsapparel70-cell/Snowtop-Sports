import React, { useState } from 'react';
import { Api } from '../../lib/api';
import {
  compressImageToDataUrl,
  removeSolidBackgroundFromDataUrl
} from '../../lib/imageCompression';

/**
 * Reusable URL + client-compressed image upload field with automatic studio background
 * detection & one-click transparent cutout removal for Admin forms.
 */
export default function ImageField({
  label = 'Image URL or Upload',
  value = '',
  onChange,
  placeholder = '/images/jersey_7v7_front.jpg or https://...',
  required = false
}) {
  const [uploading, setUploading] = useState(false);
  const [autoStripBg, setAutoStripBg] = useState(true);
  const [originalUpload, setOriginalUpload] = useState('');
  const [uploadStatus, setUploadStatus] = useState('');
  const [uploadError, setUploadError] = useState('');

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError('');
    setUploadStatus('');
    try {
      const compressed = await compressImageToDataUrl(file, { maxDim: 1000, quality: 0.85 });
      setOriginalUpload(compressed);

      let finalDataUrl = compressed;
      if (autoStripBg) {
        const stripped = await removeSolidBackgroundFromDataUrl(compressed, {
          maxDim: 1000,
          tolerance: 46,
          onlyIfUniform: true
        });
        finalDataUrl = stripped.dataUrl;
        if (stripped.applied) {
          setUploadStatus('Solid studio background removed & trimmed cleanly.');
        }
      }

      const res = await Api.uploadImage(file.name, finalDataUrl);
      onChange(res.url || finalDataUrl);
    } catch (err) {
      setUploadError(err.message || 'Image upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleManualRemoveBg = async () => {
    if (!value) return;
    setUploading(true);
    setUploadError('');
    setUploadStatus('');
    try {
      if (!originalUpload) setOriginalUpload(value);
      const result = await removeSolidBackgroundFromDataUrl(value, {
        maxDim: 1000,
        tolerance: 52,
        onlyIfUniform: false
      });
      if (result.applied) {
        onChange(result.dataUrl);
        setUploadStatus('Studio background removed to transparent cutout.');
      } else {
        setUploadStatus(
          result.reason === 'already_transparent'
            ? 'Image already has transparent background.'
            : 'No uniform solid border background found to remove.'
        );
      }
    } catch (err) {
      setUploadError(err.message || 'Could not remove background.');
    } finally {
      setUploading(false);
    }
  };

  const handleRestoreOriginal = () => {
    if (!originalUpload) return;
    onChange(originalUpload);
    setUploadStatus('Restored original uploaded image.');
    setUploadError('');
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-label text-label-xs uppercase tracking-wider text-on-surface-dark-variant">
          {label} {required && <span className="text-athletic-red">*</span>}
        </span>

        <label className="inline-flex items-center gap-1.5 text-[11px] text-on-surface-dark-variant cursor-pointer">
          <input
            type="checkbox"
            checked={autoStripBg}
            onChange={(e) => setAutoStripBg(e.target.checked)}
            className="rounded border-outline-dark bg-surface-dark text-athletic-red focus:ring-athletic-red"
          />
          <span>Auto-remove white/solid BG</span>
        </label>
      </div>

      <div className="flex items-center gap-2.5">
        {value ? (
          <div className="w-14 h-14 rounded-xl bg-primary-black border border-outline-dark flex items-center justify-center p-1 shrink-0 overflow-hidden">
            <img
              src={value}
              alt={label}
              className="w-full h-full object-contain"
            />
          </div>
        ) : (
          <div className="w-14 h-14 rounded-xl bg-primary-black border border-outline-dark flex items-center justify-center text-on-surface-dark-variant shrink-0">
            <span className="material-symbols-outlined text-lg">image</span>
          </div>
        )}

        <input
          type="text"
          required={required}
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setOriginalUpload('');
            setUploadStatus('');
          }}
          placeholder={placeholder}
          className="flex-1 min-w-0 rounded-xl bg-surface-dark border border-outline-dark px-3 py-2 text-xs font-mono text-on-surface-dark placeholder:text-on-surface-dark-variant/60 focus:border-athletic-red focus:outline-none"
        />

        <label className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-surface-dark-elevated border border-outline-dark hover:border-athletic-red text-xs font-label uppercase text-on-surface-dark cursor-pointer transition-colors">
          <span className="material-symbols-outlined text-sm text-athletic-red">upload</span>
          <span>{uploading ? '...' : 'Upload'}</span>
          <input type="file" accept="image/*" onChange={handleFile} className="sr-only" disabled={uploading} />
        </label>
      </div>

      {value && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={uploading}
            onClick={handleManualRemoveBg}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-dark border border-outline-dark hover:border-athletic-red text-[11px] font-label uppercase text-on-surface-dark transition-colors"
          >
            <span className="material-symbols-outlined text-xs text-athletic-red">auto_fix_high</span>
            <span>Remove Solid BG</span>
          </button>

          {originalUpload && originalUpload !== value && (
            <button
              type="button"
              disabled={uploading}
              onClick={handleRestoreOriginal}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-dark border border-outline-dark hover:border-athletic-red text-[11px] font-label uppercase text-on-surface-dark-variant hover:text-on-surface-dark transition-colors"
            >
              <span className="material-symbols-outlined text-xs">undo</span>
              <span>Keep Original</span>
            </button>
          )}

          {uploadStatus && <span className="text-[11px] text-green-400">{uploadStatus}</span>}
        </div>
      )}

      {uploadError && <p className="text-xs text-athletic-red">{uploadError}</p>}
    </div>
  );
}
