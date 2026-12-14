'use client';

import React, { useState } from 'react';
import { AlertTriangleIcon, CheckCircleIcon } from '@/components/ui/icons';
import { convertToWebP } from '@/lib/image-converter';

interface R2UploaderProps {
  value?: string;
  onChange: (url: string) => void;
  label?: string;
  helperText?: string;
}

export default function R2Uploader({
  value,
  onChange,
  label = 'Media Asset (Cloudflare R2)',
  helperText = 'Auto-converts PNG/JPG to WebP format for fast landing page loading',
}: R2UploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [statusText, setStatusText] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const uploadFile = async (rawFile: File) => {
    setIsUploading(true);
    setError(null);

    try {
      // 1. Automatic WebP Conversion
      setStatusText('Optimizing & Converting to WebP...');
      const fileToUpload = await convertToWebP(rawFile, 0.88, 1920, 1080);

      // 2. Upload to Cloudflare R2 / Server storage
      setStatusText('Uploading WebP to Cloudflare R2...');
      const formData = new FormData();
      formData.append('file', fileToUpload);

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
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setIsUploading(false);
      setStatusText('');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) uploadFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) uploadFile(file);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs font-mono text-slate-700 dark:text-slate-300 font-semibold tracking-wide flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 dark:bg-cyan-400"></span>
          {label}
        </label>
        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20">
          Auto-WebP Active
        </span>
      </div>

      {value ? (
        <div className="p-1 rounded-xl bg-slate-100 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08]">
          <div className="relative group rounded-lg overflow-hidden bg-white dark:bg-black/50 p-2.5 flex items-center gap-3 border border-slate-200/60 dark:border-transparent">
            {/* Preview Image with Bezel */}
            <div className="relative w-14 h-14 rounded-lg overflow-hidden border border-slate-200 dark:border-white/10 shrink-0 bg-slate-100 dark:bg-black/60">
              <img src={value} alt="Uploaded Asset" className="w-full h-full object-cover" />
            </div>

            <div className="flex-1 min-w-0 space-y-0.5">
              <p className="text-[11px] font-mono text-slate-900 dark:text-white truncate font-medium">{value}</p>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-semibold">
                  <CheckCircleIcon className="w-3 h-3" />
                  WebP Optimized
                </span>
                <span className="text-[10px] font-mono text-slate-500">R2 Object Storage</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onChange('')}
              className="px-2.5 py-1 bg-rose-50 dark:bg-rose-500/10 hover:bg-rose-100 dark:hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 rounded-md text-[10px] font-mono border border-rose-200 dark:border-rose-500/20 transition-all"
            >
              Replace
            </button>
          </div>
        </div>
      ) : (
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
          <input type="file" accept="image/png,image/jpeg,image/jpg,image/webp,image/bmp" onChange={handleFileChange} disabled={isUploading} className="hidden" />

          <div className="w-9 h-9 rounded-xl bg-white dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] flex items-center justify-center mb-2 text-cyan-600 dark:text-cyan-400 group-hover:scale-110 transition-transform shadow-xs">
            {isUploading ? (
              <svg className="w-4 h-4 animate-spin text-cyan-500 dark:text-cyan-400" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : (
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" x2="12" y1="3" y2="15" />
              </svg>
            )}
          </div>

          <span className="text-xs font-mono font-medium text-slate-700 dark:text-slate-200">
            {isUploading ? statusText : 'Click or Drag & Drop image (PNG / JPG / WebP)'}
          </span>
          <span className="text-[10px] font-mono text-slate-500 mt-1">{helperText}</span>
        </label>
      )}

      {error && (
        <p className="text-[10px] font-mono text-rose-500 dark:text-rose-400 flex items-center gap-1.5">
          <AlertTriangleIcon className="w-3.5 h-3.5" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
