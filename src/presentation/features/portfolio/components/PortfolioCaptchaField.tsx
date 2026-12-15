'use client';

import React from 'react';

interface PortfolioCaptchaFieldProps {
  captchaImage: string;
  captchaAnswer: string;
  isLoadingCaptcha: boolean;
  statusMessage: string;
  statusType: 'info' | 'error' | 'success';
  onChangeAnswer: (value: string) => void;
  onRefresh: () => void;
}

export default function PortfolioCaptchaField({
  captchaImage,
  captchaAnswer,
  isLoadingCaptcha,
  statusMessage,
  statusType,
  onChangeAnswer,
  onRefresh,
}: PortfolioCaptchaFieldProps) {
  return (
    <div>
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <label
          htmlFor="contact-captcha"
          className="text-xs font-mono font-semibold text-[#373D45] dark:text-[#C7CCD1]"
        >
          Verification Code
        </label>
        <span className="text-xs font-mono text-[#525A65] dark:text-[#9AA2AC]">
          Not case-sensitive
        </span>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex items-center gap-2 shrink-0">
          <div className="h-[48px] flex-1 sm:flex-none sm:w-[192px] rounded-md overflow-hidden border border-[#78808A] dark:border-[#626A75] bg-[#ECE8DF] dark:bg-[#20242A] flex items-center justify-center select-none">
            {isLoadingCaptcha || !captchaImage ? (
              <span className="text-xs font-mono text-[#525A65] dark:text-[#9AA2AC]">
                Loading...
              </span>
            ) : (
              <img
                src={captchaImage}
                alt="5-character verification code"
                width={200}
                height={52}
                draggable={false}
                className="w-full h-full object-contain"
              />
            )}
          </div>
          <button
            type="button"
            onClick={onRefresh}
            disabled={isLoadingCaptcha}
            aria-label="Get a new verification code"
            title="New code"
            className="min-h-[48px] min-w-[44px] px-3 rounded-md bg-[#F6F4EF] hover:bg-[#ECE8DF] dark:bg-[#111315] dark:hover:bg-[#20242A] border border-[#78808A] dark:border-[#626A75] text-[#141619] dark:text-[#F3F2EE] flex items-center justify-center transition-colors disabled:opacity-50 shrink-0"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-4 h-4"
              aria-hidden="true"
            >
              <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
              <path d="M3 3v5h5" />
              <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
              <path d="M16 16h5v5" />
            </svg>
          </button>
        </div>

        <input
          id="contact-captcha"
          type="text"
          name="captchaAnswer"
          required
          maxLength={5}
          autoComplete="off"
          spellCheck={false}
          aria-invalid={
            statusType === 'error' && statusMessage.toLowerCase().includes('code')
              ? true
              : undefined
          }
          aria-describedby={statusMessage ? 'contact-status' : undefined}
          value={captchaAnswer}
          onChange={(e) => onChangeAnswer(e.target.value.toUpperCase())}
          placeholder="Type the 5 characters"
          className="w-full sm:flex-1 min-h-[48px] px-3.5 py-2.5 rounded-md bg-[#F6F4EF] dark:bg-[#111315] border border-[#78808A] dark:border-[#626A75] text-[#141619] dark:text-[#F3F2EE] font-mono text-base tracking-[0.2em] uppercase placeholder:font-sans placeholder:text-sm placeholder:tracking-normal placeholder:normal-case placeholder-[#525A65] dark:placeholder-[#9AA2AC] transition-colors"
        />
      </div>
    </div>
  );
}
