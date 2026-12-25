'use client';

import React, { useState, useEffect } from 'react';
import { PiGithubLogo, PiLinkedinLogo, PiInstagramLogo, PiArrowUp } from 'react-icons/pi';

export default function PortfolioFooter() {
  const [timeString, setTimeString] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeString(
        now.toLocaleTimeString('en-US', {
          hour12: false,
          timeZone: 'Asia/Jakarta',
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="py-12 bg-[#ECE8DF]/75 dark:bg-[#111315] text-xs">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              scrollToTop();
            }}
            className="flex items-center gap-3 min-h-[44px] pr-2 rounded-md transition-colors group"
          >
            <span className="w-10 h-10 flex items-center justify-center flex-shrink-0">
              <svg
                viewBox="0 0 240 240"
                width={40}
                height={40}
                role="img"
                aria-label="Cikal Chievo Arment logo"
                className="w-10 h-10 block"
              >
                <polyline
                  points="72,78 30,120 72,162"
                  fill="none"
                  strokeWidth="16"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="stroke-[#141413] dark:stroke-[#F4F1EA] [transform:translateX(0)] transition-transform duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:[transform:translateX(-9px)] group-focus-visible:[transform:translateX(-9px)] motion-reduce:transition-none motion-reduce:[transform:none]"
                />
                <polyline
                  points="168,78 210,120 168,162"
                  fill="none"
                  strokeWidth="16"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="stroke-[#141413] dark:stroke-[#F4F1EA] [transform:translateX(0)] transition-transform duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:[transform:translateX(9px)] group-focus-visible:[transform:translateX(9px)] motion-reduce:transition-none motion-reduce:[transform:none]"
                />
                <path
                  d="M99,93 C99,88.6 103.8,85.9 107.6,88.1 L153.6,115.1 C157.4,117.3 157.4,122.7 153.6,124.9 L107.6,151.9 C103.8,154.1 99,151.4 99,147 Z"
                  className="fill-[#E54222] dark:fill-[#F05232]"
                />
              </svg>
            </span>
            <div>
              <span className="font-display font-bold text-sm text-[#141619] dark:text-[#F3F2EE]">
                Cikal Chievo Arment
              </span>
              <p className="text-xs text-[#525A65] dark:text-[#9AA2AC]">
                IT &amp; Multimedia Enthusiast
              </p>
            </div>
          </a>

          <div className="flex items-center gap-2.5">
            <a
              href="https://github.com/cikalchievoart"
              target="_blank"
              rel="noopener noreferrer"
              className="min-w-[44px] min-h-[44px] rounded-md bg-[#FFFFFF] dark:bg-[#181B1F] hover:bg-[#E2DDD2] dark:hover:bg-[#20242A] border border-[#78808A] dark:border-[#626A75] text-[#141619] dark:text-[#F3F2EE] flex items-center justify-center transition-colors"
              aria-label="GitHub Profile"
            >
              <PiGithubLogo size={18} aria-hidden="true" />
            </a>
            <a
              href="https://www.linkedin.com/in/cikal-chievo-arment/"
              target="_blank"
              rel="noopener noreferrer"
              className="min-w-[44px] min-h-[44px] rounded-md bg-[#FFFFFF] dark:bg-[#181B1F] hover:bg-[#E2DDD2] dark:hover:bg-[#20242A] border border-[#78808A] dark:border-[#626A75] text-[#141619] dark:text-[#F3F2EE] flex items-center justify-center transition-colors"
              aria-label="LinkedIn Profile"
            >
              <PiLinkedinLogo size={18} aria-hidden="true" />
            </a>
            <a
              href="https://www.instagram.com/cikalchievo.art/"
              target="_blank"
              rel="noopener noreferrer"
              className="min-w-[44px] min-h-[44px] rounded-md bg-[#FFFFFF] dark:bg-[#181B1F] hover:bg-[#E2DDD2] dark:hover:bg-[#20242A] border border-[#78808A] dark:border-[#626A75] text-[#141619] dark:text-[#F3F2EE] flex items-center justify-center transition-colors"
              aria-label="Instagram Profile"
            >
              <PiInstagramLogo size={18} aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={scrollToTop}
              className="min-w-[44px] min-h-[44px] rounded-md bg-[#FFFFFF] dark:bg-[#181B1F] hover:bg-[#E2DDD2] dark:hover:bg-[#20242A] border border-[#78808A] dark:border-[#626A75] text-[#141619] dark:text-[#F3F2EE] flex items-center justify-center transition-colors"
              title="Back to top"
              aria-label="Scroll back to top"
            >
              <PiArrowUp size={15} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-[#141619]/12 dark:border-[#F3F2EE]/12 flex flex-col sm:flex-row justify-between items-center gap-3 text-[#525A65] dark:text-[#9AA2AC] font-mono text-xs">
          <div>&copy; {new Date().getFullYear()} Cikal Chievo Arment</div>
          <div>Batam, ID (UTC+7){timeString ? ` · ${timeString}` : ''}</div>
        </div>
      </div>
    </footer>
  );
}
