import React, { useState } from 'react';
import { Api } from '../../lib/api';
import { compressImageToDataUrl } from '../../lib/imageCompression';

/**
 * Reusable URL + client-compressed image upload field for Admin forms.
 */
export default function ImageField({
  label = 'Image URL or Upload',
  value = '',
  onChange,
  placeholder = '/images/jersey_7v7_front.jpg or https://...',
  required = false
}) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError('');
    try {
      const compressed = await compressImageToDataUrl(file, { maxDim: 1000, quality: 0.82 });
      const res = await Api.uploadImage(file.name, compressed);
      onChange(res.url || compressed);
    } catch (err) {
      setUploadError(err.message || 'Image upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <span className="font-label text-label-xs uppercase tracking-wider text-on-surface-dark-variant">
        {label} {required && <span className="text-athletic-red">*</span>}
      </span>

      <div className="flex items-center gap-2.5">
        {value ? (
          <img
            src={value}
            alt={label}
            className="w-12 h-12 rounded-xl object-cover bg-primary-black border border-outline-dark shrink-0"
          />
        ) : (
          <div className="w-12 h-12 rounded-xl bg-primary-black border border-outline-dark flex items-center justify-center text-on-surface-dark-variant shrink-0">
            <span className="material-symbols-outlined text-lg">image</span>
          </div>
        )}

        <input
          type="text"
          required={required}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 min-w-0 rounded-xl bg-surface-dark border border-outline-dark px-3 py-2 text-xs font-mono text-on-surface-dark placeholder:text-on-surface-dark-variant/60 focus:border-athletic-red focus:outline-none"
        />

        <label className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-surface-dark-elevated border border-outline-dark hover:border-athletic-red text-xs font-label uppercase text-on-surface-dark cursor-pointer transition-colors">
          <span className="material-symbols-outlined text-sm text-athletic-red">upload</span>
          <span>{uploading ? '...' : 'Upload'}</span>
          <input type="file" accept="image/*" onChange={handleFile} className="sr-only" disabled={uploading} />
        </label>
      </div>

      {uploadError && <p className="text-xs text-athletic-red">{uploadError}</p>}
    </div>
  );
}
