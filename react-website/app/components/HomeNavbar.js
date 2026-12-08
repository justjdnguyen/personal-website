"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

const NAV_ITEMS = [
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
];

export default function HomeNavbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");

  useEffect(() => {
    const sections = ["home", "experience", "projects", "skills", "contact"];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    sections.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setIsMenuOpen(false);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#0c0a08]">
      <div className="max-w-6xl mx-auto px-6 md:px-10 h-[68px] flex items-center justify-between">
        {/* Monogram */}
        <button
          type="button"
          onClick={() => scrollTo("home")}
          aria-label="Jimmy Nguyen — scroll to top"
          className="inline-flex items-center gap-3 min-h-[44px] text-white hover:opacity-85 transition-opacity"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 534 534"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M184.976 212.481C184.576 362.881 185.243 351.681 174.709 373.548C166.443 390.614 154.043 401.681 136.176 407.814C128.709 410.348 124.709 410.881 110.043 410.881C94.5759 410.881 91.3759 410.348 80.8426 407.014C66.9759 402.481 52.0426 393.014 44.3092 384.081L39.1092 377.948L27.6426 390.348C21.2426 397.148 16.0426 403.148 16.0426 403.681C16.0426 405.814 29.1092 418.748 36.7092 424.348C59.5092 440.614 85.6426 447.014 119.376 444.614C170.309 441.014 203.376 413.548 217.243 363.548L220.709 350.881L221.109 214.481L221.509 78.2142H203.509H185.509L184.976 212.481Z"
              fill="#ffffff"
            />
            <path
              d="M232.043 83.1475C233.776 85.9475 240.576 98.0809 247.376 110.214C254.043 122.348 261.243 135.148 263.376 138.881C266.576 144.748 286.976 176.214 324.709 233.814C346.843 267.681 361.643 290.214 376.709 313.548C385.376 326.748 396.176 343.281 400.709 350.214C405.376 357.148 419.376 378.748 432.043 398.214C444.576 417.681 456.309 435.548 457.776 437.814L460.709 442.214H477.776C487.109 442.214 494.709 441.814 494.709 441.281C494.709 440.881 487.109 427.548 477.909 411.681C463.109 386.348 448.576 363.148 411.643 306.214C392.576 276.881 381.776 260.081 366.576 236.481C358.176 223.548 348.709 208.614 345.376 203.548C331.109 181.548 285.109 110.214 275.376 94.8809L264.709 78.3475L246.976 78.2142H229.109L232.043 83.1475Z"
              fill="#9e9890"
            />
            <path
              d="M461.376 221.014C461.376 356.881 461.509 363.948 463.776 367.281C465.109 369.281 472.709 382.214 480.709 396.214C488.576 410.081 495.643 422.081 496.309 422.748C496.843 423.548 497.376 346.214 497.376 251.148V78.2142H479.376H461.376V221.014Z"
              fill="#ffffff"
            />
          </svg>
          <span className="font-sans text-[15px] font-medium text-white">
            Jimmy Nguyen
          </span>
        </button>

        {/* Desktop nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8"
        >
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollTo(item.id)}
              className={`min-h-[44px] inline-flex items-center text-[15px] font-sans transition-colors ${
                activeSection === item.id
                  ? "text-white font-medium"
                  : "text-[#9e9890] hover:text-white"
              }`}
            >
              {item.label}
            </button>
          ))}
          <Link
            href="/photos"
            className="min-h-[44px] inline-flex items-center gap-2 text-[15px] font-sans text-[#9e9890] hover:text-white transition-colors"
          >
            <span
              className="w-2 h-2 rounded-full bg-[#d93829]"
              aria-hidden="true"
            />
            Darkroom
          </Link>
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setIsMenuOpen((o) => !o)}
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={isMenuOpen}
          className="md:hidden min-h-[44px] px-3 inline-flex items-center justify-center bg-[#181512] text-white text-[14px] font-medium rounded-sm"
        >
          {isMenuOpen ? "Close" : "Menu"}
        </button>
      </div>

      {/* Mobile full-width drawer */}
      {isMenuOpen && (
        <div className="md:hidden bg-[#181512]">
          <div className="max-w-6xl mx-auto px-6 py-6 flex flex-col gap-2">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollTo(item.id)}
                className="min-h-[48px] text-left text-[16px] text-white hover:text-[#c9a45a] transition-colors"
              >
                {item.label}
              </button>
            ))}
            <Link
              href="/photos"
              onClick={() => setIsMenuOpen(false)}
              className="min-h-[48px] inline-flex items-center gap-2.5 text-[16px] text-white hover:text-[#c9a45a] transition-colors"
            >
              <span
                className="w-2 h-2 rounded-full bg-[#d93829]"
                aria-hidden="true"
              />
              Darkroom (35mm film)
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
