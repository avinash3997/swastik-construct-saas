'use client';

import React from 'react';
import { ProjectSummary } from '@/types/construction';
import { formatNPR } from '@/lib/calculations';

export function OverviewCharts({ summary }: { summary: ProjectSummary }) {
  const days = summary.dailyComparison;
  const maxVal = Math.max(
    1,
    ...days.flatMap((d) => [d.earnedBoqValue, d.totalExpense])
  );

  const categories = [
    { label: 'Material Cost', value: summary.totalMaterialCost, color: 'bg-blue-600', hex: '#2563EB' },
    { label: 'Machinery Rental', value: summary.totalMachineCost, color: 'bg-amber-500', hex: '#F59E0B' },
    { label: 'Labor & OT', value: summary.totalLaborCost, color: 'bg-emerald-500', hex: '#10B981' },
    { label: 'Fuel & Lubricants', value: summary.totalFuelCost, color: 'bg-orange-500', hex: '#F97316' },
    { label: 'Fooding & Lodging', value: summary.totalFoodingCost, color: 'bg-sky-500', hex: '#0EA5E9' },
    { label: 'Miscellaneous', value: summary.totalMiscCost, color: 'bg-slate-500', hex: '#64748B' },
  ].sort((a, b) => b.value - a.value);

  const totalExp = Math.max(1, summary.totalActualExpense);

  // Donut segments calculation
  const circumference = 2 * Math.PI * 24;
  const donutSegments = categories.reduce<
    Array<{ label: string; hex: string; pct: number; dashArray: string; dashOffset: number }>
  >((acc, cat) => {
    const pct = summary.totalActualExpense > 0 ? cat.value / totalExp : 0;
    const len = pct * circumference;
    const prevOffset = acc.reduce((s, item) => s + (item.pct * circumference), 0);
    acc.push({
      label: cat.label,
      hex: cat.hex,
      pct,
      dashArray: `${len.toFixed(2)} ${circumference.toFixed(2)}`,
      dashOffset: -prevOffset,
    });
    return acc;
  }, []);

  return (
    <div className="grid lg:grid-cols-12 gap-4 sm:gap-6">
      {/* Daily BOQ Earned vs Expense Chart */}
      <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Daily BOQ Earned vs. Site Expense</h3>
            <p className="text-[11px] sm:text-xs text-slate-500">
              Auto-aggregated across supervisor &amp; engineer logs
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-semibold">
            <span className="inline-flex items-center gap-1.5 text-slate-700">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
              Earned BOQ
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-700">
              <span className="w-2.5 h-2.5 rounded-sm bg-blue-600" />
              Site Expense
            </span>
          </div>
        </div>

        {days.length === 0 ? (
          <div className="h-44 flex items-center justify-center text-xs sm:text-sm text-slate-400 text-center px-4">
            No daily entries recorded yet. Add work or expense logs to see real-time telemetry.
          </div>
        ) : (
          <div className="space-y-2.5">
            <div className="h-48 flex items-end gap-2.5 sm:gap-3 pt-4 pb-2 border-b border-slate-100 overflow-x-auto no-scrollbar">
              {days.map((d) => {
                const earnedH = Math.max(6, Math.round((d.earnedBoqValue / maxVal) * 150));
                const expH = Math.max(6, Math.round((d.totalExpense / maxVal) * 150));
                return (
                  <div key={d.date} className="flex-1 min-w-[54px] flex flex-col items-center gap-1.5">
                    <div className="w-full flex items-end justify-center gap-1.5 h-[155px]">
                      <div
                        className="w-4 sm:w-5 rounded-t-md bg-emerald-500 hover:bg-emerald-600 transition-all"
                        style={{ height: `${earnedH}px` }}
                        title={`Earned BOQ (${d.date}): ${formatNPR(d.earnedBoqValue)}`}
                      />
                      <div
                        className="w-4 sm:w-5 rounded-t-md bg-blue-600 hover:bg-blue-700 transition-all"
                        style={{ height: `${expH}px` }}
                        title={`Actual Expense (${d.date}): ${formatNPR(d.totalExpense)}`}
                      />
                    </div>
                    <div className="text-[10px] font-mono font-medium text-slate-500">{d.date.slice(5)}</div>
                  </div>
                );
              })}
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
              <span>{days.length} active site day(s)</span>
              <span className="font-mono">NPR Telemetry</span>
            </div>
          </div>
        )}
      </div>

      {/* Expense Breakdown + SVG Donut */}
      <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-2xs space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Site Cost Mix</h3>
            <p className="text-[11px] sm:text-xs text-slate-500">
              Total Spend:{' '}
              <span className="font-bold font-mono text-slate-900">
                {formatNPR(summary.totalActualExpense)}
              </span>
            </p>
          </div>

          <svg viewBox="0 0 64 64" className="w-14 h-14 shrink-0 -rotate-90">
            <circle cx="32" cy="32" r="24" fill="none" stroke="#F1F5F9" strokeWidth="8" />
            {summary.totalActualExpense > 0 &&
              donutSegments.map((seg) => (
                <circle
                  key={seg.label}
                  cx="32"
                  cy="32"
                  r="24"
                  fill="none"
                  stroke={seg.hex}
                  strokeWidth="8"
                  strokeDasharray={seg.dashArray}
                  strokeDashoffset={seg.dashOffset}
                />
              ))}
          </svg>
        </div>

        <div className="space-y-2.5">
          {categories.map((cat) => {
            const pct = summary.totalActualExpense > 0 ? (cat.value / totalExp) * 100 : 0;
            return (
              <div key={cat.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700">{cat.label}</span>
                  <span className="tabular-nums font-semibold text-slate-900 font-mono text-[11px]">
                    {formatNPR(cat.value)}{' '}
                    <span className="text-slate-400 font-sans font-normal">({pct.toFixed(1)}%)</span>
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${cat.color} transition-all`}
                    style={{ width: `${Math.min(100, pct)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
