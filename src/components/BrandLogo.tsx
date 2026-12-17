import React from 'react';

export function BrandLogo({
  size = 'md',
  subtitle,
  dark = false,
}: {
  size?: 'sm' | 'md' | 'lg';
  subtitle?: string;
  dark?: boolean;
}) {
  const iconDim = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9';
  const titleSize =
    size === 'sm'
      ? 'text-[15px] sm:text-base'
      : size === 'lg'
      ? 'text-lg sm:text-xl'
      : 'text-base sm:text-[17px]';

  return (
    <div className="inline-flex items-center gap-2.5 select-none min-w-0">
      <div
        className={`${iconDim} rounded-xl bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-700 flex items-center justify-center shadow-sm shadow-blue-600/20 ring-1 ring-blue-500/20 shrink-0`}
      >
        {/* Architectural Compass & Rising Tower Monogram (Clean, Unambiguous S + Girder) */}
        <svg
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-5 h-5"
          aria-hidden="true"
        >
          <path
            d="M7 23V12L16 6L25 12V23"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M11 23V15.5H16V23"
            stroke="#93C5FD"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M16 15.5H21V23"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M5.5 23.5H26.5"
            stroke="#34D399"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="leading-tight min-w-0">
        <div className="flex items-center gap-1.5">
          <span
            className={`${titleSize} font-extrabold tracking-tight whitespace-nowrap ${
              dark ? 'text-white' : 'text-slate-900'
            }`}
          >
            Swastik Construct
          </span>
          <span
            className={`hidden sm:inline-flex items-center text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md shrink-0 ${
              dark
                ? 'bg-blue-500/20 text-blue-300 border border-blue-400/30'
                : 'bg-blue-50 text-blue-700 border border-blue-200/80'
            }`}
          >
            ERP
          </span>
        </div>
        {subtitle && (
          <div
            className={`text-[10px] sm:text-[11px] font-medium truncate max-w-[165px] sm:max-w-[260px] ${
              dark ? 'text-slate-400' : 'text-slate-500'
            }`}
          >
            {subtitle}
          </div>
        )}
      </div>
    </div>
  );
}
