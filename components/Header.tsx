"use client";

import React, { useState, useEffect } from "react";
import ThemeToggle from "./ThemeToggle";

interface NavItem {
  id: string;
  label: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: "home", label: "Home" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "gallery", label: "Gallery" },
  { id: "contact", label: "Contact" },
];

export default function Header() {
  const [activeSection, setActiveSection] = useState<string>("home");
  const [isMobileOpen, setIsMobileOpen] = useState<boolean>(false);
  const [scrolled, setScrolled] = useState<boolean>(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 16);

      const scrollPosition = window.scrollY + 180;
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(item.id);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!isMobileOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsMobileOpen(false);
        document.body.style.overflow = "auto";
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileOpen]);

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) {
      const yOffset = -84;
      const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: "smooth" });
      setActiveSection(id);
      if (isMobileOpen) {
        setIsMobileOpen(false);
        document.body.style.overflow = "auto";
      }
    }
  };

  const toggleMobileMenu = () => {
    if (isMobileOpen) {
      setIsMobileOpen(false);
      document.body.style.overflow = "auto";
    } else {
      setIsMobileOpen(true);
      document.body.style.overflow = "hidden";
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-colors border-b ${
        scrolled
          ? "bg-[#F6F4EF] dark:bg-[#111315] border-[#141619]/15 dark:border-[#F3F2EE]/15"
          : "bg-[#F6F4EF]/95 dark:bg-[#111315]/95 border-[#141619]/10 dark:border-[#F3F2EE]/10"
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Identity Link */}
        <a
          href="#home"
          onClick={(e) => scrollToSection(e, "home")}
          className="flex items-center gap-3 min-w-0 flex-1 lg:flex-initial min-h-[44px] pr-2 rounded-md hover:opacity-85 transition-opacity group"
        >
          <div className="w-9 h-9 rounded-md overflow-hidden border border-[#78808A] dark:border-[#626A75] flex-shrink-0 bg-[#ECE8DF] dark:bg-[#20242A]">
            <img
              src="/images/profil.png"
              alt="Cikal Chievo Arment"
              width={36}
              height={36}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-display font-bold text-sm text-[#141619] dark:text-[#F3F2EE] tracking-tight truncate">
              Cikal Chievo Arment
            </span>
            <span className="text-xs text-[#525A65] dark:text-[#9AA2AC] font-mono truncate">
              IT &amp; Multimedia Enthusiast
            </span>
          </div>
        </a>

        {/* Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => scrollToSection(e, item.id)}
                className={`inline-flex items-center min-h-[44px] px-3.5 rounded-md text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-[#141619] text-[#F6F4EF] dark:bg-[#F3F2EE] dark:text-[#111315] font-semibold"
                    : "text-[#373D45] dark:text-[#C7CCD1] hover:text-[#141619] dark:hover:text-[#F3F2EE] hover:bg-[#ECE8DF] dark:hover:bg-[#20242A]"
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:block">
            <ThemeToggle />
          </div>

          <a
            href="#contact"
            onClick={(e) => scrollToSection(e, "contact")}
            className="hidden sm:inline-flex items-center justify-center min-h-[44px] px-4 rounded-md bg-[#B83B14] hover:bg-[#9D300F] text-[#FFFFFF] dark:bg-[#E85D2F] dark:hover:bg-[#F4784E] dark:text-[#111315] text-sm font-semibold transition-colors"
          >
            Contact
          </a>

          <button
            type="button"
            onClick={toggleMobileMenu}
            aria-expanded={isMobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={isMobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="lg:hidden min-w-[44px] min-h-[44px] rounded-md bg-[#ECE8DF] dark:bg-[#20242A] border border-[#78808A] dark:border-[#626A75] flex items-center justify-center text-[#141619] dark:text-[#F3F2EE] hover:bg-[#E2DDD2] dark:hover:bg-[#272C33] transition-colors"
          >
            <i className={`fas ${isMobileOpen ? "fa-times" : "fa-bars"} text-sm`} aria-hidden="true"></i>
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Drawer */}
      {isMobileOpen && (
        <div id="mobile-nav-drawer" className="fixed inset-0 z-50 lg:hidden">
          <div
            onClick={toggleMobileMenu}
            aria-hidden="true"
            className="absolute inset-0 bg-black/65"
          />

          <div
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            className="absolute top-0 right-0 w-[85%] max-w-xs h-full bg-[#F6F4EF] dark:bg-[#111315] border-l border-[#141619]/15 dark:border-[#F3F2EE]/15 p-5 flex flex-col justify-between shadow-2xl"
          >
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#141619]/15 dark:border-[#F3F2EE]/15">
                <span className="font-mono text-xs text-[#525A65] dark:text-[#9AA2AC]">
                  Navigation
                </span>
                <button
                  type="button"
                  onClick={toggleMobileMenu}
                  className="min-w-[44px] min-h-[44px] rounded-md bg-[#ECE8DF] dark:bg-[#20242A] border border-[#78808A] dark:border-[#626A75] flex items-center justify-center text-[#141619] dark:text-[#F3F2EE]"
                  aria-label="Close navigation menu"
                >
                  <i className="fas fa-times text-sm" aria-hidden="true"></i>
                </button>
              </div>

              <nav aria-label="Mobile sections" className="flex flex-col gap-1.5 mt-5">
                {NAV_ITEMS.map((item, index) => {
                  const isActive = activeSection === item.id;
                  return (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      onClick={(e) => scrollToSection(e, item.id)}
                      className={`flex items-center justify-between min-h-[44px] px-4 rounded-md text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-[#141619] text-[#F6F4EF] dark:bg-[#F3F2EE] dark:text-[#111315] font-semibold"
                          : "text-[#373D45] dark:text-[#C7CCD1] hover:bg-[#ECE8DF] dark:hover:bg-[#20242A]"
                      }`}
                    >
                      <span>{item.label}</span>
                      <span
                        className={`font-mono text-xs ${
                          isActive
                            ? "text-[#F6F4EF]/80 dark:text-[#111315]/80"
                            : "text-[#525A65] dark:text-[#9AA2AC]"
                        }`}
                      >
                        0{index + 1}
                      </span>
                    </a>
                  );
                })}
              </nav>
            </div>

            <div className="pt-4 border-t border-[#141619]/15 dark:border-[#F3F2EE]/15 flex flex-col gap-4">
              <ThemeToggle variant="expanded" />

              <a
                href="#contact"
                onClick={(e) => scrollToSection(e, "contact")}
                className="w-full inline-flex items-center justify-center min-h-[44px] rounded-md bg-[#B83B14] hover:bg-[#9D300F] text-[#FFFFFF] dark:bg-[#E85D2F] dark:hover:bg-[#F4784E] dark:text-[#111315] text-sm font-semibold transition-colors"
              >
                Send Project Brief
              </a>
              <p className="text-xs font-mono text-[#525A65] dark:text-[#9AA2AC] text-center">
                © {new Date().getFullYear()} Cikal Chievo Arment
              </p>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
