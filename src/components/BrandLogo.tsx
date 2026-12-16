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
      ? 'text-sm sm:text-base'
      : size === 'lg'
      ? 'text-lg sm:text-xl'
      : 'text-base sm:text-lg';

  return (
    <div className="inline-flex items-center gap-2.5 select-none min-w-0">
      <div
        className={`${iconDim} rounded-xl bg-slate-900 border border-amber-500/40 flex items-center justify-center shadow-sm shrink-0`}
      >
        <svg
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-5 h-5 sm:w-6 sm:h-6"
          aria-hidden="true"
        >
          <path
            d="M18 4L30 10.5V25.5L18 32L6 25.5V10.5L18 4Z"
            stroke="#D97706"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M18 9V27M11 13.5L18 9.5L25 13.5M11 22.5L18 26.5L25 22.5"
            stroke="#F8FAFC"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="18" cy="18" r="2.5" fill="#F59E0B" />
        </svg>
      </div>
      <div className="leading-tight min-w-0">
        <div className="flex items-center gap-1.5">
          <span
            className={`${titleSize} font-bold tracking-tight whitespace-nowrap ${
              dark ? 'text-white' : 'text-slate-900'
            }`}
          >
            Swastik Construct
          </span>
          <span className="hidden sm:inline-block text-[10px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded-md bg-amber-500/15 text-amber-700 border border-amber-500/30 shrink-0">
            ERP
          </span>
        </div>
        {subtitle && (
          <div
            className={`text-[10px] sm:text-[11px] font-medium truncate max-w-[150px] sm:max-w-[240px] ${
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
