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
  const titleSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-xl' : 'text-lg';

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        className={`${iconDim} rounded-xl bg-slate-900 border border-amber-500/40 flex items-center justify-center shadow-sm shrink-0`}
      >
        <svg
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-6 h-6"
          aria-hidden="true"
        >
          {/* Architectural Steel & Keystone Crest */}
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
      <div className="leading-tight">
        <div className="flex items-center gap-2">
          <span
            className={`${titleSize} font-bold tracking-tight ${
              dark ? 'text-white' : 'text-slate-900'
            }`}
          >
            Swastik Construct
          </span>
          <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-700 border border-amber-500/30">
            ERP
          </span>
        </div>
        {subtitle && (
          <div className={`text-[11px] font-medium ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
            {subtitle}
          </div>
        )}
      </div>
    </div>
  );
}
