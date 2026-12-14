'use client';

import React, { useState } from 'react';
import { AlertTriangleIcon, CheckCircleIcon, XIcon, PlusIcon, RefreshIcon } from '@/components/ui/icons';
import { convertToWebP } from '@/lib/image-converter';
import { formatMediaUrl } from '@/lib/media';

interface MultiImageUploaderProps {
  images: string[];
  onChange: (images: string[]) => void;
  label?: string;
  helperText?: string;
}

export default function MultiImageUploader({
  images = [],
  onChange,
  label = 'Project Gallery & Screenshots (Cloudflare R2)',
  helperText = 'Upload multiple PNG/JPG/WebP files. First image acts as primary cover.',
}: MultiImageUploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [manualUrl, setManualUrl] = useState('');

  const uploadMultipleFiles = async (files: FileList | File[]) => {
    if (!files || files.length === 0) return;
    setIsUploading(true);
    setError(null);

    const uploadedUrls: string[] = [];

    try {
      const fileArray = Array.from(files);
      for (let i = 0; i < fileArray.length; i++) {
        const file = fileArray[i];
        setUploadProgress(`Optimizing ${i + 1}/${fileArray.length}: ${file.name}...`);

        // 1. Convert to next-gen WebP
        const webpFile = await convertToWebP(file, 0.88, 1920, 1080);

        // 2. Upload to R2 / Server storage
        setUploadProgress(`Uploading ${i + 1}/${fileArray.length} to Cloudflare R2...`);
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
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setIsUploading(false);
      setUploadProgress('');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      uploadMultipleFiles(e.target.files);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files) {
      uploadMultipleFiles(e.dataTransfer.files);
    }
  };

  const handleRemoveImage = (indexToRemove: number) => {
    const updated = images.filter((_, idx) => idx !== indexToRemove);
    onChange(updated);
  };

  const handleSetAsPrimary = (indexToPromote: number) => {
    if (indexToPromote === 0) return;
    const promoted = images[indexToPromote];
    const rest = images.filter((_, idx) => idx !== indexToPromote);
    onChange([promoted, ...rest]);
  };

  const handleAddManualUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualUrl.trim()) return;
    onChange([...images, manualUrl.trim()]);
    setManualUrl('');
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-xs font-mono text-slate-700 dark:text-slate-300 font-semibold tracking-wide flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 dark:bg-cyan-400"></span>
          {label}
        </label>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-50 dark:bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border border-cyan-200 dark:border-cyan-500/20 font-bold">
          {images.length} Image{images.length !== 1 ? 's' : ''} Attached
        </span>
      </div>

      {/* Grid of uploaded images with double-bezel thumbnails */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 p-2 rounded-xl bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-white/[0.08]">
          {images.map((url, idx) => (
            <div
              key={idx}
              className={`relative group rounded-lg overflow-hidden border transition-all ${
                idx === 0
                  ? 'border-cyan-500/60 ring-1 ring-cyan-500/40 bg-cyan-500/5'
                  : 'border-slate-200 dark:border-white/10 hover:border-slate-400 dark:hover:border-white/30'
              }`}
            >
              <div className="aspect-video w-full overflow-hidden bg-slate-200 dark:bg-black/60 relative">
                <img
                  src={formatMediaUrl(url)}
                  alt={`Screenshot ${idx + 1}`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                />

                {/* Primary Cover Badge */}
                {idx === 0 && (
                  <span className="absolute top-1.5 left-1.5 text-[9px] font-mono px-1.5 py-0.5 rounded bg-cyan-500 text-black font-extrabold shadow-sm">
                    COVER
                  </span>
                )}

                {/* Remove button */}
                <button
                  type="button"
                  onClick={() => handleRemoveImage(idx)}
                  className="absolute top-1.5 right-1.5 w-5 h-5 rounded bg-black/70 hover:bg-rose-600 text-white flex items-center justify-center transition-all opacity-80 hover:opacity-100"
                  title="Remove image"
                >
                  <XIcon size={10} className="w-2.5 h-2.5" />
                </button>
              </div>

              <div className="p-1.5 bg-white dark:bg-[#0c1017] flex items-center justify-between text-[10px] font-mono">
                <span className="text-slate-500 truncate max-w-[80px]">#{idx + 1}</span>
                {idx !== 0 && (
                  <button
                    type="button"
                    onClick={() => handleSetAsPrimary(idx)}
                    className="text-cyan-600 dark:text-cyan-400 hover:underline"
                  >
                    Set Cover
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Multi-File Drag & Drop Upload Zone */}
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`border border-dashed rounded-xl p-5 flex flex-col items-center justify-center cursor-pointer transition-all duration-200 ${
          isDragging
            ? 'border-cyan-500 dark:border-cyan-400 bg-cyan-50 dark:bg-cyan-500/10 shadow-[0_0_20px_rgba(0,240,255,0.15)]'
            : 'border-slate-300 dark:border-white/[0.12] hover:border-cyan-400 dark:hover:border-cyan-500/40 bg-slate-50 dark:bg-black/30 hover:bg-slate-100/60 dark:hover:bg-white/[0.02]'
        }`}
      >
        <input
          type="file"
          multiple
          accept="image/png,image/jpeg,image/jpg,image/webp,image/bmp"
          onChange={handleFileChange}
          disabled={isUploading}
          className="hidden"
        />

        <div className="w-9 h-9 rounded-xl bg-white dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] flex items-center justify-center mb-2 text-cyan-600 dark:text-cyan-400 shadow-xs">
          {isUploading ? (
            <RefreshIcon size={16} className="w-4 h-4 animate-spin text-cyan-500" />
          ) : (
            <PlusIcon size={16} className="w-4 h-4" />
          )}
        </div>

        <span className="text-xs font-mono font-medium text-slate-700 dark:text-slate-200">
          {isUploading ? uploadProgress : 'Click or Drag & Drop Multiple Images (Auto-WebP)'}
        </span>
        <span className="text-[10px] font-mono text-slate-500 mt-1">{helperText}</span>
      </label>

      {/* Direct Image Path / URL Input */}
      <div className="flex gap-2 items-center">
        <input
          type="text"
          value={manualUrl}
          onChange={(e) => setManualUrl(e.target.value)}
          placeholder="Or paste image path (e.g. /images/mahakarya2.png)"
          className="flex-1 px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.08] text-xs font-mono text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-500/50"
        />
        <button
          type="button"
          onClick={handleAddManualUrl}
          className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.04] hover:bg-slate-200 dark:hover:bg-white/[0.08] text-slate-700 dark:text-slate-200 text-xs font-mono border border-slate-200 dark:border-white/[0.08] transition-all"
        >
          Add URL
        </button>
      </div>

      {error && (
        <p className="text-[10px] font-mono text-rose-500 dark:text-rose-400 flex items-center gap-1.5">
          <AlertTriangleIcon size={14} className="w-3.5 h-3.5" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
