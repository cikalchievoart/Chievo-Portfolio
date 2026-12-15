"use client";

import React, { useState, useEffect } from "react";

export default function Footer() {
  const [timeString, setTimeString] = useState<string>("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeString(
        now.toLocaleTimeString("en-US", {
          hour12: false,
          timeZone: "Asia/Jakarta",
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="py-12 bg-[#ECE8DF]/75 dark:bg-[#111315] text-xs">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md overflow-hidden border border-[#78808A] dark:border-[#626A75] flex-shrink-0 bg-[#FFFFFF] dark:bg-[#181B1F]">
              <img
                src="/images/profil.jpg"
                alt="Cikal Chievo Arment"
                width={40}
                height={40}
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <span className="font-display font-bold text-sm text-[#141619] dark:text-[#F3F2EE]">
                Cikal Chievo Arment
              </span>
              <p className="text-xs text-[#525A65] dark:text-[#9AA2AC]">
                IT &amp; Multimedia Enthusiast
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href="https://github.com/cikalchievoart"
              target="_blank"
              rel="noopener noreferrer"
              className="min-w-[44px] min-h-[44px] rounded-md bg-[#FFFFFF] dark:bg-[#181B1F] hover:bg-[#E2DDD2] dark:hover:bg-[#20242A] border border-[#78808A] dark:border-[#626A75] text-[#141619] dark:text-[#F3F2EE] flex items-center justify-center transition-colors"
              aria-label="GitHub Profile"
            >
              <i className="fab fa-github text-base" aria-hidden="true"></i>
            </a>
            <a
              href="https://www.linkedin.com/in/cikal-chievo-arment/"
              target="_blank"
              rel="noopener noreferrer"
              className="min-w-[44px] min-h-[44px] rounded-md bg-[#FFFFFF] dark:bg-[#181B1F] hover:bg-[#E2DDD2] dark:hover:bg-[#20242A] border border-[#78808A] dark:border-[#626A75] text-[#141619] dark:text-[#F3F2EE] flex items-center justify-center transition-colors"
              aria-label="LinkedIn Profile"
            >
              <i className="fab fa-linkedin text-base" aria-hidden="true"></i>
            </a>
            <a
              href="https://www.instagram.com/cikalchievo.art/"
              target="_blank"
              rel="noopener noreferrer"
              className="min-w-[44px] min-h-[44px] rounded-md bg-[#FFFFFF] dark:bg-[#181B1F] hover:bg-[#E2DDD2] dark:hover:bg-[#20242A] border border-[#78808A] dark:border-[#626A75] text-[#141619] dark:text-[#F3F2EE] flex items-center justify-center transition-colors"
              aria-label="Instagram Profile"
            >
              <i className="fab fa-instagram text-base" aria-hidden="true"></i>
            </a>
            <button
              type="button"
              onClick={scrollToTop}
              className="min-w-[44px] min-h-[44px] rounded-md bg-[#FFFFFF] dark:bg-[#181B1F] hover:bg-[#E2DDD2] dark:hover:bg-[#20242A] border border-[#78808A] dark:border-[#626A75] text-[#141619] dark:text-[#F3F2EE] flex items-center justify-center transition-colors"
              title="Back to top"
              aria-label="Scroll back to top"
            >
              <i className="fas fa-arrow-up text-xs" aria-hidden="true"></i>
            </button>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-[#141619]/12 dark:border-[#F3F2EE]/12 flex flex-col sm:flex-row justify-between items-center gap-3 text-[#525A65] dark:text-[#9AA2AC] font-mono text-xs">
          <div>
            © {new Date().getFullYear()} Cikal Chievo Arment
          </div>
          <div>
            Batam, ID (UTC+7){timeString ? ` · ${timeString}` : ""}
          </div>
        </div>
      </div>
    </footer>
  );
}
