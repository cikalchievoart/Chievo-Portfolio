'use client';

import React, { useState, useId } from 'react';
import {
  AlertTriangleIcon,
  CheckCircleIcon,
  XIcon,
  PlusIcon,
  RefreshIcon,
} from '@presentation/shared/ui/AppIcons';
import { convertToWebP } from '@presentation/shared/lib/imageConverterUtil';
import { formatMediaUrl } from '@presentation/shared/lib/mediaUrlUtil';

interface AdminMultiImageUploaderProps {
  images: string[];
  onChange: (images: string[]) => void;
  label?: string;
  helperText?: string;
}

export default function AdminMultiImageUploader({
  images = [],
  onChange,
  label = 'Media Gallery Images',
  helperText = 'Upload multiple photos at once. The first image is used as the cover.',
}: AdminMultiImageUploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [manualUrl, setManualUrl] = useState('');

  const fileInputId = useId();
  const manualUrlId = useId();

  const handleFilesSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    setError(null);
    setSuccessMsg(null);

    const uploadedUrls: string[] = [];
    const fileList = Array.from(files);

    try {
      for (let i = 0; i < fileList.length; i++) {
        const file = fileList[i];
        if (!file.type.startsWith('image/')) {
          throw new Error(`File "${file.name}" is not a valid image.`);
        }

        setUploadProgress(`Converting & uploading ${i + 1} of ${fileList.length}...`);
        const webpFile = await convertToWebP(file, 0.88, 1920, 1080);

        const formData = new FormData();
        formData.append('file', webpFile);

        const res = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });

        const json = await res.json();
        if (res.ok && json.data?.url) {
          uploadedUrls.push(json.data.url);
        } else {
          throw new Error(json.error || `Failed to upload ${file.name}`);
        }
      }

      onChange([...images, ...uploadedUrls]);
      setSuccessMsg(`${uploadedUrls.length} image(s) uploaded.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setIsUploading(false);
      setUploadProgress('');
      e.target.value = '';
    }
  };

  const handleAddManualUrl = () => {
    if (!manualUrl.trim()) return;
    onChange([...images, manualUrl.trim()]);
    setManualUrl('');
  };

  const handleRemoveImage = (index: number) => {
    onChange(images.filter((_, i) => i !== index));
  };

  const handleSetAsCover = (index: number) => {
    if (index === 0) return;
    const item = images[index];
    const remaining = images.filter((_, i) => i !== index);
    onChange([item, ...remaining]);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="block text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1]">
          {label} ({images.length})
        </span>
        {successMsg && (
          <span
            role="status"
            className="text-xs font-medium text-[#0F6E47] dark:text-[#34D399] inline-flex items-center gap-1"
          >
            <CheckCircleIcon className="w-3.5 h-3.5" />
            <span>{successMsg}</span>
          </span>
        )}
      </div>

      {images.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 p-3 rounded-lg bg-[#F6F4EF] dark:bg-[#20242A] border border-[#141619]/12 dark:border-[#F3F2EE]/12">
          {images.map((url, idx) => (
            <div
              key={`${url}-${idx}`}
              className="rounded-md overflow-hidden border border-[#141619]/15 dark:border-[#F3F2EE]/15 bg-[#FFFFFF] dark:bg-[#181B1F]"
            >
              <div className="relative aspect-video bg-[#ECE8DF] dark:bg-[#111315]">
                <img
                  src={formatMediaUrl(url)}
                  alt={`Uploaded item ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
                {idx === 0 && (
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-[#B83B14] dark:bg-[#E85D2F] text-[#FFFFFF] dark:text-[#111315] text-[10px] font-mono font-semibold uppercase">
                    Cover
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between gap-1 p-1.5 border-t border-[#141619]/10 dark:border-[#F3F2EE]/10">
                {idx !== 0 ? (
                  <button
                    type="button"
                    onClick={() => handleSetAsCover(idx)}
                    className="flex-1 min-h-[44px] px-2 rounded text-xs font-medium text-[#373D45] dark:text-[#C7CCD1] hover:bg-[#ECE8DF] dark:hover:bg-[#20242A] transition-colors"
                  >
                    Set Cover
                  </button>
                ) : (
                  <span className="flex-1 px-2 text-xs font-mono text-[#525A65] dark:text-[#9AA2AC]">
                    Primary
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => handleRemoveImage(idx)}
                  aria-label={`Remove image ${idx + 1}`}
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded text-[#991B1B] dark:text-[#FCA5A5] hover:bg-[#FEE2E2] dark:hover:bg-[#7F1D1D]/40 transition-colors"
                >
                  <XIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="relative rounded-md border border-dashed border-[#141619]/25 dark:border-[#F3F2EE]/25 hover:border-[#B83B14] dark:hover:border-[#E85D2F] bg-[#F6F4EF] dark:bg-[#20242A] p-4 transition-colors">
        <label
          htmlFor={fileInputId}
          className="cursor-pointer flex items-center justify-center gap-2 min-h-[44px] text-center"
        >
          <input
            id={fileInputId}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFilesSelect}
            disabled={isUploading}
            className="sr-only"
          />
          {isUploading ? (
            <div className="flex items-center gap-2 text-sm text-[#A3320F] dark:text-[#F4784E] font-medium">
              <RefreshIcon className="w-4 h-4 animate-spin" />
              <span>{uploadProgress || 'Uploading images...'}</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-sm font-medium text-[#141619] dark:text-[#F3F2EE]">
              <PlusIcon className="w-4 h-4 text-[#B83B14] dark:text-[#E85D2F]" />
              <span>Select or drop multiple images (auto-converted to WebP)</span>
            </div>
          )}
        </label>
      </div>

      <div className="flex items-center gap-2">
        <label htmlFor={manualUrlId} className="sr-only">
          Add image URL manually
        </label>
        <input
          id={manualUrlId}
          type="text"
          value={manualUrl}
          onChange={(e) => setManualUrl(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAddManualUrl();
            }
          }}
          placeholder="Or paste an image URL..."
          className="flex-1 min-h-[44px] px-3.5 py-2 rounded-md bg-[#F6F4EF] dark:bg-[#111315] border border-[#141619]/20 dark:border-[#F3F2EE]/20 text-xs font-mono text-[#141619] dark:text-[#F3F2EE] placeholder-[#525A65] dark:placeholder-[#9AA2AC] focus:border-[#B83B14] dark:focus:border-[#E85D2F] transition-colors"
        />
        <button
          type="button"
          onClick={handleAddManualUrl}
          disabled={!manualUrl.trim()}
          className="min-h-[44px] px-4 rounded-md bg-[#ECE8DF] dark:bg-[#20242A] hover:bg-[#141619] hover:text-[#F6F4EF] dark:hover:bg-[#F3F2EE] dark:hover:text-[#111315] text-[#141619] dark:text-[#F3F2EE] text-xs font-semibold border border-[#141619]/15 dark:border-[#F3F2EE]/15 disabled:opacity-40 transition-colors"
        >
          Add URL
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 text-xs text-[#991B1B] dark:text-[#FCA5A5] font-medium"
        >
          <AlertTriangleIcon className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <p className="text-xs text-[#525A65] dark:text-[#9AA2AC]">{helperText}</p>
    </div>
  );
}
