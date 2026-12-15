'use client';

import React, { useState, useId } from 'react';
import { AlertTriangleIcon, CheckCircleIcon } from '@presentation/shared/ui/AppIcons';
import { convertToWebP } from '@presentation/shared/lib/imageConverterUtil';
import { formatMediaUrl } from '@presentation/shared/lib/mediaUrlUtil';

interface AdminR2UploaderProps {
  value?: string;
  onChange: (url: string) => void;
  label?: string;
  helperText?: string;
}

export default function AdminR2Uploader({
  value,
  onChange,
  label = 'Media Upload (R2)',
  helperText = 'Drag or select an image to optimize and upload.',
}: AdminR2UploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [statusText, setStatusText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const fileInputId = useId();
  const urlInputId = useId();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Select an image file (JPG, PNG, WebP, or GIF).');
      return;
    }

    setIsUploading(true);
    setError(null);
    setSuccess(false);

    try {
      setStatusText('Converting image to WebP...');
      const webpFile = await convertToWebP(file, 0.88, 1920, 1080);

      setStatusText('Uploading to R2...');
      const formData = new FormData();
      formData.append('file', webpFile);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.error || 'Upload failed');
      }

      if (json.data?.url) {
        onChange(json.data.url);
        setSuccess(true);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setIsUploading(false);
      setStatusText('');
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={urlInputId}
          className="block text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1]"
        >
          {label}
        </label>
        {success && (
          <span
            role="status"
            className="text-xs font-medium text-[#0F6E47] dark:text-[#34D399] inline-flex items-center gap-1"
          >
            <CheckCircleIcon className="w-3.5 h-3.5" />
            <span>Uploaded</span>
          </span>
        )}
      </div>

      {value && (
        <div className="relative rounded-lg overflow-hidden border border-[#141619]/15 dark:border-[#F3F2EE]/15 bg-[#F6F4EF] dark:bg-[#20242A] max-w-xs aspect-video">
          <img
            src={formatMediaUrl(value)}
            alt="Uploaded preview"
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={() => onChange('')}
            className="absolute bottom-2 right-2 min-h-[44px] px-3 rounded-md bg-[#141619]/85 hover:bg-[#B91C1C] text-[#FFFFFF] text-xs font-medium transition-colors"
          >
            Clear
          </button>
        </div>
      )}

      <div className="relative rounded-md border border-dashed border-[#141619]/25 dark:border-[#F3F2EE]/25 hover:border-[#B83B14] dark:hover:border-[#E85D2F] bg-[#F6F4EF] dark:bg-[#20242A] p-4 transition-colors">
        <label
          htmlFor={fileInputId}
          className="cursor-pointer flex items-center justify-center min-h-[44px] text-center"
        >
          <input
            id={fileInputId}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            disabled={isUploading}
            className="sr-only"
          />
          {isUploading ? (
            <div className="flex items-center gap-2 text-sm text-[#A3320F] dark:text-[#F4784E] font-medium">
              <div className="w-4 h-4 border-2 border-[#B83B14] dark:border-[#E85D2F] border-t-transparent rounded-full animate-spin" />
              <span>{statusText || 'Uploading...'}</span>
            </div>
          ) : (
            <div className="space-y-1">
              <p className="text-sm font-medium text-[#141619] dark:text-[#F3F2EE]">
                Select image to convert to WebP &amp; upload
              </p>
              <p className="text-xs text-[#525A65] dark:text-[#9AA2AC]">{helperText}</p>
            </div>
          )}
        </label>
      </div>

      <input
        id={urlInputId}
        type="text"
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Or paste an image URL..."
        className="w-full min-h-[44px] px-3.5 py-2 rounded-md bg-[#F6F4EF] dark:bg-[#111315] border border-[#141619]/20 dark:border-[#F3F2EE]/20 text-xs font-mono text-[#141619] dark:text-[#F3F2EE] placeholder-[#525A65] dark:placeholder-[#9AA2AC] focus:border-[#B83B14] dark:focus:border-[#E85D2F] transition-colors"
      />

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 text-xs text-[#991B1B] dark:text-[#FCA5A5] font-medium"
        >
          <AlertTriangleIcon className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
