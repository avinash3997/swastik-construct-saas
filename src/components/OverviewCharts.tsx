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
    { label: 'Material Cost', value: summary.totalMaterialCost, color: 'bg-violet-500' },
    { label: 'Machinery Rental', value: summary.totalMachineCost, color: 'bg-amber-500' },
    { label: 'Labor & OT', value: summary.totalLaborCost, color: 'bg-emerald-500' },
    { label: 'Fuel & Lubricants', value: summary.totalFuelCost, color: 'bg-orange-500' },
    { label: 'Fooding & Lodging', value: summary.totalFoodingCost, color: 'bg-sky-500' },
    { label: 'Miscellaneous', value: summary.totalMiscCost, color: 'bg-slate-500' },
  ].sort((a, b) => b.value - a.value);

  const totalExp = Math.max(1, summary.totalActualExpense);

  return (
    <div className="grid lg:grid-cols-12 gap-6">
      {/* Daily BOQ Earned vs Expense Chart */}
      <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Daily BOQ Earned vs. Actual Expense</h3>
            <p className="text-xs text-slate-500">Auto-aggregated across all supervisor site logs</p>
          </div>
          <div className="flex items-center gap-4 text-xs font-medium">
            <span className="inline-flex items-center gap-1.5 text-slate-700">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
              Earned BOQ
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-700">
              <span className="w-2.5 h-2.5 rounded-sm bg-amber-500" />
              Site Expense
            </span>
          </div>
        </div>

        {days.length === 0 ? (
          <div className="h-52 flex items-center justify-center text-sm text-slate-400">
            No daily entries recorded yet. Add work or expense logs to see real-time charts.
          </div>
        ) : (
          <div className="space-y-3">
            <div className="h-52 flex items-end gap-3 pt-4 pb-2 border-b border-slate-100 overflow-x-auto">
              {days.map((d) => {
                const earnedH = Math.max(4, Math.round((d.earnedBoqValue / maxVal) * 165));
                const expH = Math.max(4, Math.round((d.totalExpense / maxVal) * 165));
                return (
                  <div key={d.date} className="flex-1 min-w-[64px] flex flex-col items-center gap-2 group">
                    <div className="w-full flex items-end justify-center gap-1.5 h-[170px]">
                      <div
                        className="w-5 sm:w-6 rounded-t-md bg-emerald-500/90 hover:bg-emerald-600 transition-all relative"
                        style={{ height: `${earnedH}px` }}
                        title={`Earned BOQ (${d.date}): ${formatNPR(d.earnedBoqValue)}`}
                      />
                      <div
                        className="w-5 sm:w-6 rounded-t-md bg-amber-500/90 hover:bg-amber-600 transition-all relative"
                        style={{ height: `${expH}px` }}
                        title={`Actual Expense (${d.date}): ${formatNPR(d.totalExpense)}`}
                      />
                    </div>
                    <div className="text-[11px] font-mono text-slate-500">{d.date.slice(5)}</div>
                  </div>
                );
              })}
            </div>
            <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
              <span>Showing {days.length} active site day(s)</span>
              <span>Hover bars for exact NPR amounts</span>
            </div>
          </div>
        )}
      </div>

      {/* Expense Breakdown */}
      <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <div className="mb-4">
          <h3 className="text-sm font-bold text-slate-900">Site Cost Breakdown</h3>
          <p className="text-xs text-slate-500">
            Total Actual Expense: <span className="font-semibold text-slate-900">{formatNPR(summary.totalActualExpense)}</span>
          </p>
        </div>

        <div className="space-y-3.5">
          {categories.map((cat) => {
            const pct = summary.totalActualExpense > 0 ? (cat.value / totalExp) * 100 : 0;
            return (
              <div key={cat.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700">{cat.label}</span>
                  <span className="tabular-nums font-semibold text-slate-900">
                    {formatNPR(cat.value)}{' '}
                    <span className="text-slate-400 font-normal">({pct.toFixed(1)}%)</span>
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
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
