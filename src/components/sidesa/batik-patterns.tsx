"use client";

/**
 * Reusable Batik pattern components for Indonesian village system design
 * Inspired by traditional Javanese batik motifs: Kawung, Parang, and Mega Mendung
 */

// Kawung motif - circular cross pattern (one of the oldest batik motifs)
export function BatikKawungPattern({ className = "", opacity = 0.08 }: { className?: string; opacity?: number }) {
  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="kawung-pattern" x="0" y="0" width="60" height="60" patternUnits="userSpaceOnUse">
            {/* Kawung cross petals */}
            <g fill="currentColor" opacity={opacity}>
              <ellipse cx="30" cy="18" rx="8" ry="12" />
              <ellipse cx="30" cy="42" rx="8" ry="12" />
              <ellipse cx="18" cy="30" rx="12" ry="8" />
              <ellipse cx="42" cy="30" rx="12" ry="8" />
              <circle cx="30" cy="30" r="5" />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#kawung-pattern)" className="text-amber-900" />
      </svg>
    </div>
  );
}

// Parang motif - diagonal sword-like pattern (royal motif)
export function BatikParangPattern({ className = "", opacity = 0.06 }: { className?: string; opacity?: number }) {
  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="parang-pattern" x="0" y="0" width="80" height="80" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <g stroke="currentColor" fill="none" strokeWidth="1.5" opacity={opacity}>
              {/* Parang main shape */}
              <path d="M10 0 C10 10, 20 10, 20 20 C20 30, 10 30, 10 40 C10 50, 20 50, 20 60 C20 70, 10 70, 10 80" />
              <path d="M30 0 C30 10, 40 10, 40 20 C40 30, 30 30, 30 40 C30 50, 40 50, 40 60 C40 70, 30 70, 30 80" />
              <path d="M50 0 C50 10, 60 10, 60 20 C60 30, 50 30, 50 40 C50 50, 60 50, 60 60 C60 70, 50 70, 50 80" />
              <path d="M70 0 C70 10, 80 10, 80 20 C80 30, 70 30, 70 40 C70 50, 80 50, 80 60 C80 70, 70 70, 70 80" />
              {/* Small decorative dots */}
              <circle cx="15" cy="20" r="2" fill="currentColor" />
              <circle cx="35" cy="40" r="2" fill="currentColor" />
              <circle cx="55" cy="20" r="2" fill="currentColor" />
              <circle cx="75" cy="40" r="2" fill="currentColor" />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#parang-pattern)" className="text-amber-800" />
      </svg>
    </div>
  );
}

// Mega Mendung motif - cloud pattern (Cirebon batik)
export function BatikMegaMendungPattern({ className = "", opacity = 0.07 }: { className?: string; opacity?: number }) {
  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="mega-pattern" x="0" y="0" width="100" height="60" patternUnits="userSpaceOnUse">
            <g fill="currentColor" opacity={opacity}>
              {/* Cloud layers */}
              <path d="M10 40 Q10 30, 20 28 Q25 20, 35 22 Q40 15, 50 18 Q55 12, 65 15 Q75 10, 80 18 Q90 15, 90 25 Q95 28, 95 35 Q95 42, 85 42 Q80 45, 70 42 Q60 45, 50 42 Q40 45, 30 42 Q20 45, 10 42 Z" />
              <path d="M60 55 Q60 48, 68 46 Q72 42, 78 43 Q82 39, 88 41 Q95 38, 98 43 Q100 46, 98 50 Q98 55, 90 55 Q85 57, 78 55 Q70 57, 60 55 Z" />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#mega-pattern)" className="text-green-900" />
      </svg>
    </div>
  );
}

// Horizontal batik divider/separator
export function BatikDivider({ variant = "kawung", className = "" }: { variant?: "kawung" | "parang" | "simple"; className?: string }) {
  if (variant === "simple") {
    return (
      <div className={`flex items-center justify-center gap-3 py-4 ${className}`}>
        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-amber-600/30 to-transparent" />
        <svg width="24" height="24" viewBox="0 0 24 24" className="text-amber-700 opacity-60">
          <g fill="currentColor">
            <ellipse cx="12" cy="6" rx="3" ry="5" />
            <ellipse cx="12" cy="18" rx="3" ry="5" />
            <ellipse cx="6" cy="12" rx="5" ry="3" />
            <ellipse cx="18" cy="12" rx="5" ry="3" />
            <circle cx="12" cy="12" r="2.5" />
          </g>
        </svg>
        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-amber-600/30 to-transparent" />
      </div>
    );
  }

  if (variant === "parang") {
    return (
      <div className={`relative h-8 overflow-hidden ${className}`}>
        <svg className="w-full h-full" viewBox="0 0 800 32" preserveAspectRatio="repeat" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="parang-div" x="0" y="0" width="40" height="32" patternUnits="userSpaceOnUse">
              <g stroke="currentColor" fill="none" strokeWidth="1.2" className="text-amber-700/40">
                <path d="M5 0 C5 8, 15 8, 15 16 C15 24, 5 24, 5 32" />
                <path d="M25 0 C25 8, 35 8, 35 16 C35 24, 25 24, 25 32" />
                <circle cx="10" cy="16" r="2" fill="currentColor" className="text-amber-700/30" />
                <circle cx="30" cy="16" r="2" fill="currentColor" className="text-amber-700/30" />
              </g>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#parang-div)" />
        </svg>
      </div>
    );
  }

  // kawung variant (default)
  return (
    <div className={`relative h-10 overflow-hidden ${className}`}>
      <svg className="w-full h-full" viewBox="0 0 800 40" preserveAspectRatio="repeat" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="kawung-div" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
            <g fill="currentColor" className="text-amber-700/25">
              <ellipse cx="20" cy="12" rx="5" ry="8" />
              <ellipse cx="20" cy="28" rx="5" ry="8" />
              <ellipse cx="12" cy="20" rx="8" ry="5" />
              <ellipse cx="28" cy="20" rx="8" ry="5" />
              <circle cx="20" cy="20" r="3" />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#kawung-div)" />
      </svg>
    </div>
  );
}

// Batik corner decoration
export function BatikCorner({ position = "top-left", className = "" }: { position?: "top-left" | "top-right" | "bottom-left" | "bottom-right"; className?: string }) {
  const positionClasses = {
    "top-left": "top-0 left-0",
    "top-right": "top-0 right-0 rotate-90",
    "bottom-left": "bottom-0 left-0 -rotate-90",
    "bottom-right": "bottom-0 right-0 rotate-180",
  };

  return (
    <div className={`absolute ${positionClasses[position]} w-20 h-20 opacity-20 pointer-events-none ${className}`}>
      <svg viewBox="0 0 80 80" className="text-amber-800" fill="currentColor">
        {/* Kawung corner motif */}
        <ellipse cx="30" cy="15" rx="8" ry="12" />
        <ellipse cx="15" cy="30" rx="12" ry="8" />
        <circle cx="25" cy="25" r="6" />
        <ellipse cx="45" cy="8" rx="4" ry="6" />
        <ellipse cx="8" cy="45" rx="6" ry="4" />
        <circle cx="40" cy="12" r="3" />
        <circle cx="12" cy="40" r="3" />
      </svg>
    </div>
  );
}

// Batik border strip for section edges
export function BatikBorderStrip({ className = "", color = "amber" }: { className?: string; color?: "amber" | "green" }) {
  const colorClass = color === "amber" ? "text-amber-700" : "text-green-700";
  return (
    <div className={`h-3 overflow-hidden ${className}`}>
      <svg className="w-full h-full" viewBox="0 0 400 12" preserveAspectRatio="repeat" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id={`border-strip-${color}`} x="0" y="0" width="20" height="12" patternUnits="userSpaceOnUse">
            <g fill="currentColor" className={colorClass}>
              <rect x="0" y="4" width="8" height="4" rx="1" opacity="0.4" />
              <rect x="10" y="2" width="8" height="8" rx="2" opacity="0.25" />
              <circle cx="5" cy="6" r="1.5" opacity="0.5" />
              <circle cx="15" cy="6" r="1" opacity="0.35" />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#border-strip-${color})`} />
      </svg>
    </div>
  );
}
