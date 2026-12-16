'use client';

import React from 'react';
import {
  ArrowUpRight,
  Check,
  CheckCheck,
  FileSpreadsheet,
  Lock,
  Plus,
  ShieldCheck,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useProjects, LogCollectionKey } from '@/context/ProjectContext';
import { useAuth } from '@/context/AuthContext';
import {
  calcFoodMiscCost,
  calcLaborCost,
  calcMachineFuelCost,
  calcMaterialCost,
  calcMBQuantity,
  calcWorkQuantity,
  formatNPR,
  formatNumber,
} from '@/lib/calculations';
import { exportSectionCsv } from '@/lib/exports';
import {
  BillingBasis,
  EntryStatus,
  MiscExpenseType,
  SkillType,
  WorkflowAudit,
  WorkUnit,
} from '@/types/construction';
import { DecimalInput } from '@/components/DecimalInput';

const TODAY = new Date().toISOString().slice(0, 10);

const cellInput =
  'w-full bg-transparent px-2 py-1 rounded-md border border-transparent hover:border-stone-300 focus:border-amber-500 focus:bg-white focus:outline-none text-xs disabled:opacity-60 disabled:cursor-not-allowed';

function isRowLocked(status: EntryStatus | undefined, role: string | undefined): boolean {
  if (status === 'Approved' && role !== 'company') return true;
  if (status === 'Verified' && role === 'supervisor') return true;
  return false;
}

function BulkReviewBar({
  collection,
  entries,
}: {
  collection: LogCollectionKey;
  entries: Array<{ id: string } & WorkflowAudit>;
}) {
  const { currentUser } = useAuth();
  const { setLogStatus } = useProjects();

  if (!currentUser) return null;

  if (currentUser.role === 'engineer') {
    const pending = entries.filter(
      (e) => !e.status || e.status === 'Pending Verification' || e.status === 'Revision Requested'
    );
    if (pending.length === 0) return null;
    return (
      <button
        type="button"
        onClick={() => pending.forEach((e) => setLogStatus(collection, e.id, 'Verified'))}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold cursor-pointer"
      >
        <ShieldCheck className="w-3.5 h-3.5" />
        <span>Verify All Pending ({pending.length})</span>
      </button>
    );
  }

  if (currentUser.role === 'company') {
    const verified = entries.filter((e) => e.status === 'Verified');
    if (verified.length === 0) return null;
    return (
      <button
        type="button"
        onClick={() => verified.forEach((e) => setLogStatus(collection, e.id, 'Approved'))}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
      >
        <CheckCheck className="w-3.5 h-3.5" />
        <span>Approve Verified ({verified.length})</span>
      </button>
    );
  }

  return null;
}

function WorkflowCell({
  collection,
  entry,
}: {
  collection: LogCollectionKey;
  entry: { id: string } & WorkflowAudit;
}) {
  const { currentUser } = useAuth();
  const { setLogStatus } = useProjects();
  const status: EntryStatus = entry.status || 'Pending Verification';

  const badgeClass =
    status === 'Approved'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
      : status === 'Verified'
      ? 'bg-sky-50 text-sky-700 border-sky-200'
      : status === 'Revision Requested'
      ? 'bg-rose-50 text-rose-700 border-rose-200'
      : 'bg-amber-50 text-amber-700 border-amber-200';

  return (
    <div className="flex flex-col gap-1 min-w-[140px]">
      <span
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-semibold w-fit ${badgeClass}`}
      >
        {status === 'Approved' && <Lock className="w-2.5 h-2.5" />}
        {status}
      </span>
      <div className="flex items-center gap-1">
        {currentUser?.role === 'engineer' && status !== 'Approved' && status !== 'Verified' && (
          <>
            <button
              type="button"
              onClick={() => setLogStatus(collection, entry.id, 'Verified')}
              className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-sky-600 hover:bg-sky-700 text-white text-[10px] font-semibold cursor-pointer"
              title="Verify entry as Site Engineer"
            >
              <ShieldCheck className="w-3 h-3" />
              Verify
            </button>
            <button
              type="button"
              onClick={() => setLogStatus(collection, entry.id, 'Revision Requested')}
              className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-rose-100 hover:bg-rose-200 text-rose-700 text-[10px] font-semibold cursor-pointer"
              title="Flag for revision"
            >
              <XCircle className="w-3 h-3" />
            </button>
          </>
        )}
        {currentUser?.role === 'company' && status !== 'Approved' && (
          <>
            <button
              type="button"
              onClick={() => setLogStatus(collection, entry.id, 'Approved')}
              className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-semibold cursor-pointer"
              title="Approve entry as Company Head Office"
            >
              <Check className="w-3 h-3" />
              Approve
            </button>
            <button
              type="button"
              onClick={() => setLogStatus(collection, entry.id, 'Revision Requested')}
              className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-rose-100 hover:bg-rose-200 text-rose-700 text-[10px] font-semibold cursor-pointer"
              title="Reject / Request revision"
            >
              <XCircle className="w-3 h-3" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export function BoqMasterTable() {
  const { currentUser } = useAuth();
  const { activeProject, activeSummary, addBoqItem, updateBoqItem, deleteBoqItem } = useProjects();
  if (!activeProject || !activeSummary) return null;

  const isSupervisor = currentUser?.role === 'supervisor';

  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
      <div className="px-5 py-4 border-b border-stone-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Master Bill of Quantities (BOQ)</h3>
          <p className="text-xs text-slate-500">
            {isSupervisor
              ? 'Reference BOQ items & quantities for site execution.'
              : 'Edit contract quantities & rates. Executed Qty & Earned Value auto-update from Daily Work Log.'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {!isSupervisor && (
            <button
              onClick={() => exportSectionCsv('boq-master', activeProject, activeSummary)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-slate-700 text-xs font-semibold cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>CSV</span>
            </button>
          )}
          {currentUser?.role === 'company' && (
            <button
              onClick={() =>
                addBoqItem({
                  code: `BOQ-${String(activeProject.boqItems.length + 1).padStart(2, '0')}`,
                  description: 'New BOQ Work Activity',
                  unit: 'cum',
                  contractQty: 100,
                  unitRate: 1000,
                })
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add BOQ Item</span>
            </button>
          )}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-stone-50 border-b border-stone-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              <th className="py-2.5 px-3">Code</th>
              <th className="py-2.5 px-3 min-w-[240px]">Work Activity / Description</th>
              <th className="py-2.5 px-3 w-20">Unit</th>
              <th className="py-2.5 px-3 text-right w-28">Contract Qty</th>
              {!isSupervisor && <th className="py-2.5 px-3 text-right w-28">Rate (NPR)</th>}
              {!isSupervisor && <th className="py-2.5 px-3 text-right">Total BOQ Amt</th>}
              <th className="py-2.5 px-3 text-right">Executed</th>
              <th className="py-2.5 px-3 text-right">Remaining</th>
              {!isSupervisor && <th className="py-2.5 px-3 text-right">Earned Value</th>}
              <th className="py-2.5 px-3 text-right w-28">Progress %</th>
              {currentUser?.role === 'company' && <th className="py-2.5 px-3 w-10" />}
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 text-xs">
            {activeSummary.computedBoq.map((item) => (
              <tr key={item.id} className="hover:bg-stone-50/80">
                <td className="py-2 px-2">
                  <input
                    disabled={isSupervisor}
                    value={item.code}
                    onChange={(e) => updateBoqItem(item.id, { code: e.target.value })}
                    className={`${cellInput} font-mono font-semibold w-20`}
                  />
                </td>
                <td className="py-2 px-2">
                  <input
                    disabled={isSupervisor}
                    value={item.description}
                    onChange={(e) => updateBoqItem(item.id, { description: e.target.value })}
                    className={cellInput}
                  />
                </td>
                <td className="py-2 px-2">
                  <input
                    disabled={isSupervisor}
                    value={item.unit}
                    onChange={(e) => updateBoqItem(item.id, { unit: e.target.value })}
                    className={`${cellInput} w-16`}
                  />
                </td>
                <td className="py-2 px-2">
                  <DecimalInput
                    disabled={isSupervisor}
                    value={item.contractQty}
                    onChange={(v) => updateBoqItem(item.id, { contractQty: v })}
                    className={`${cellInput} text-right tabular-nums`}
                  />
                </td>
                {!isSupervisor && (
                  <td className="py-2 px-2">
                    <DecimalInput
                      value={item.unitRate}
                      onChange={(v) => updateBoqItem(item.id, { unitRate: v })}
                      className={`${cellInput} text-right tabular-nums`}
                    />
                  </td>
                )}
                {!isSupervisor && (
                  <td className="py-2 px-3 text-right font-medium tabular-nums text-slate-700">
                    {formatNPR(item.totalAmount)}
                  </td>
                )}
                <td className="py-2 px-3 text-right font-semibold tabular-nums text-emerald-700">
                  {formatNumber(item.executedQty)}
                </td>
                <td className="py-2 px-3 text-right tabular-nums text-slate-500">
                  {formatNumber(item.remainingQty)}
                </td>
                {!isSupervisor && (
                  <td className="py-2 px-3 text-right font-bold tabular-nums text-slate-900">
                    {formatNPR(item.earnedValue)}
                  </td>
                )}
                <td className="py-2 px-3 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <div className="w-12 h-1.5 rounded-full bg-stone-100 overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full"
                        style={{ width: `${Math.min(100, item.progressPct)}%` }}
                      />
                    </div>
                    <span className="tabular-nums font-semibold text-slate-700">
                      {item.progressPct.toFixed(1)}%
                    </span>
                  </div>
                </td>
                {currentUser?.role === 'company' && (
                  <td className="py-2 px-2 text-center">
                    <button
                      onClick={() => deleteBoqItem(item.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                      title="Delete BOQ item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function MeasurementBookTable() {
  const { currentUser } = useAuth();
  const { activeProject, activeSummary, addMbEntry, updateMbEntry, deleteMbEntry, addDailyWork } =
    useProjects();
  if (!activeProject || !activeSummary) return null;
  const defaultCode = activeProject.boqItems[0]?.code || 'BOQ-01';
  const isSupervisor = currentUser?.role === 'supervisor';

  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
      <div className="px-5 py-4 border-b border-stone-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900">
            Measurement Book (MB) — L × B × H Precision Calculator
          </h3>
          <p className="text-xs text-slate-500">
            Supports exact decimal values (e.g. 2.10, 0.65). Auto-calculates quantities and pushes to Daily Work Log.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <BulkReviewBar collection="mbEntries" entries={activeProject.mbEntries} />
          {!isSupervisor && (
            <button
              onClick={() => exportSectionCsv('mb', activeProject, activeSummary)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-slate-700 text-xs font-semibold cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>CSV</span>
            </button>
          )}
          <button
            onClick={() =>
              addMbEntry({
                date: TODAY,
                boqCode: defaultCode,
                siteSection: 'Ch 0+000 - 0+050',
                particular: 'Site Measurement',
                no: 1,
                length: 2.1,
                breadth: 1.0,
                height: 0.5,
                remark: '',
              })
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add MB Row</span>
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-stone-50 border-b border-stone-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              <th className="py-2.5 px-3 w-32">Date</th>
              <th className="py-2.5 px-3 w-28">BOQ Code</th>
              <th className="py-2.5 px-3 min-w-[150px]">Site Section</th>
              <th className="py-2.5 px-3 min-w-[140px]">Particular</th>
              <th className="py-2.5 px-3 text-right w-18">No</th>
              <th className="py-2.5 px-3 text-right w-24">Length</th>
              <th className="py-2.5 px-3 text-right w-24">Breadth</th>
              <th className="py-2.5 px-3 text-right w-24">Height</th>
              <th className="py-2.5 px-3 text-right w-24">Qty (Auto)</th>
              <th className="py-2.5 px-3 min-w-[120px]">Remark</th>
              <th className="py-2.5 px-3">Audit Status</th>
              <th className="py-2.5 px-3 w-28 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 text-xs">
            {activeProject.mbEntries.map((m) => {
              const qty = calcMBQuantity(m);
              const locked = isRowLocked(m.status, currentUser?.role);
              return (
                <tr key={m.id} className="hover:bg-stone-50/80">
                  <td className="py-2 px-2">
                    <input
                      type="date"
                      disabled={locked}
                      value={m.date}
                      onChange={(e) => updateMbEntry(m.id, { date: e.target.value })}
                      className={cellInput}
                    />
                  </td>
                  <td className="py-2 px-2">
                    <select
                      disabled={locked}
                      value={m.boqCode}
                      onChange={(e) => updateMbEntry(m.id, { boqCode: e.target.value })}
                      className={`${cellInput} font-mono font-semibold`}
                    >
                      {activeProject.boqItems.map((b) => (
                        <option key={b.id} value={b.code}>
                          {b.code}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-2 px-2">
                    <input
                      disabled={locked}
                      value={m.siteSection}
                      onChange={(e) => updateMbEntry(m.id, { siteSection: e.target.value })}
                      className={cellInput}
                    />
                  </td>
                  <td className="py-2 px-2">
                    <input
                      disabled={locked}
                      value={m.particular}
                      onChange={(e) => updateMbEntry(m.id, { particular: e.target.value })}
                      className={cellInput}
                    />
                  </td>
                  <td className="py-2 px-2">
                    <DecimalInput
                      disabled={locked}
                      decimals={2}
                      value={m.no}
                      onChange={(v) => updateMbEntry(m.id, { no: v })}
                      className={`${cellInput} text-right tabular-nums`}
                    />
                  </td>
                  <td className="py-2 px-2">
                    <DecimalInput
                      disabled={locked}
                      decimals={2}
                      value={m.length}
                      onChange={(v) => updateMbEntry(m.id, { length: v })}
                      className={`${cellInput} text-right tabular-nums`}
                    />
                  </td>
                  <td className="py-2 px-2">
                    <DecimalInput
                      disabled={locked}
                      decimals={2}
                      value={m.breadth}
                      onChange={(v) => updateMbEntry(m.id, { breadth: v })}
                      className={`${cellInput} text-right tabular-nums`}
                    />
                  </td>
                  <td className="py-2 px-2">
                    <DecimalInput
                      disabled={locked}
                      decimals={2}
                      value={m.height}
                      onChange={(v) => updateMbEntry(m.id, { height: v })}
                      className={`${cellInput} text-right tabular-nums`}
                    />
                  </td>
                  <td className="py-2 px-3 text-right font-bold tabular-nums text-slate-900">
                    {qty.toFixed(2)}
                  </td>
                  <td className="py-2 px-2">
                    <input
                      disabled={locked}
                      value={m.remark}
                      onChange={(e) => updateMbEntry(m.id, { remark: e.target.value })}
                      className={cellInput}
                    />
                  </td>
                  <td className="py-2 px-2">
                    <WorkflowCell collection="mbEntries" entry={m} />
                  </td>
                  <td className="py-2 px-2 text-center">
                    <div className="inline-flex items-center gap-1">
                      <button
                        onClick={() =>
                          addDailyWork({
                            date: m.date,
                            boqCode: m.boqCode,
                            workCategory: m.particular || 'Excavation',
                            structureType: m.siteSection || 'Drain',
                            unit: 'cumec',
                            no: m.no,
                            length: m.length,
                            breadth: m.breadth,
                            height: m.height,
                            executedQty: qty,
                            remarks: `From MB: ${m.particular}`,
                          })
                        }
                        className="inline-flex items-center gap-0.5 px-2 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[11px] font-semibold cursor-pointer"
                        title="Push this measured quantity to Daily Work Log"
                      >
                        <span>Push</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </button>
                      {!locked && (
                        <button
                          onClick={() => deleteMbEntry(m.id)}
                          className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const WORK_CATEGORIES = [
  'Excavation',
  'Soling',
  'PCC (1:2:4)',
  'Plum Concrete',
  'RCC (1:1.5:3)',
  'Stone Masonry',
  'Formwork',
  'Reinforcement',
  'Sub-Grade / Base Course',
  'Premix / Pavement',
  'Hume Pipe / Gabion',
];

const STRUCTURE_TYPES = [
  'Drain',
  'Foundation',
  'Wall',
  'Roadway',
  'Culvert',
  'Retaining Wall',
  'Catch Pit',
];

export function DailyWorkTable() {
  const { currentUser } = useAuth();
  const { activeProject, activeSummary, addDailyWork, updateDailyWork, deleteDailyWork } = useProjects();
  if (!activeProject || !activeSummary) return null;
  const boqMap = new Map(activeProject.boqItems.map((b) => [b.code, b]));
  const isSupervisor = currentUser?.role === 'supervisor';

  const handleDimChange = (
    w: (typeof activeProject.dailyWorkLogs)[number],
    patch: Partial<typeof w>
  ) => {
    const next = { ...w, ...patch };
    const qty = calcWorkQuantity(next);
    updateDailyWork(w.id, { ...patch, executedQty: qty });
  };

  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
      <datalist id="boq-manual-list">
        {activeProject.boqItems.map((b) => (
          <option key={b.id} value={b.code}>
            {b.description}
          </option>
        ))}
      </datalist>
      <datalist id="work-category-list">
        {WORK_CATEGORIES.map((c) => (
          <option key={c} value={c} />
        ))}
      </datalist>
      <datalist id="structure-type-list">
        {STRUCTURE_TYPES.map((s) => (
          <option key={s} value={s} />
        ))}
      </datalist>

      <div className="px-5 py-4 border-b border-stone-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900">
            Daily Work Progress &amp; Measurement (L × B × H)
          </h3>
          <p className="text-xs text-slate-500">
            Manual BOQ, Work Activity Category, Structure (Drain/Foundation/Wall), Unit (cumec/sqm/rm) &amp; dimensions in meters.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <BulkReviewBar collection="dailyWorkLogs" entries={activeProject.dailyWorkLogs} />
          {!isSupervisor && (
            <button
              onClick={() => exportSectionCsv('daily-work', activeProject, activeSummary)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-slate-700 text-xs font-semibold cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>CSV</span>
            </button>
          )}
          <button
            onClick={() => {
              const init = {
                unit: 'cumec' as WorkUnit,
                no: 1,
                length: 2.1,
                breadth: 0.8,
                height: 0.65,
              };
              addDailyWork({
                date: TODAY,
                boqCode: activeProject.boqItems[0]?.code || 'BOQ-01',
                workCategory: 'Excavation',
                structureType: 'Drain',
                ...init,
                executedQty: calcWorkQuantity(init),
                unitRate: activeProject.boqItems[0]?.unitRate || 0,
                remarks: '',
              });
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Log Work</span>
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-stone-50 border-b border-stone-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              <th className="py-2.5 px-3 w-32">Date</th>
              <th className="py-2.5 px-3 w-28">BOQ (Manual)</th>
              <th className="py-2.5 px-3 min-w-[140px]">Work Activity</th>
              <th className="py-2.5 px-3 min-w-[120px]">Structure</th>
              <th className="py-2.5 px-3 w-24">Unit</th>
              <th className="py-2.5 px-3 text-right w-18">No</th>
              <th className="py-2.5 px-3 text-right w-22">Length (m)</th>
              <th className="py-2.5 px-3 text-right w-22">Breadth (m)</th>
              <th className="py-2.5 px-3 text-right w-22">Height (m)</th>
              <th className="py-2.5 px-3 text-right w-24">Qty (Auto)</th>
              {!isSupervisor && <th className="py-2.5 px-3 text-right w-24">Rate</th>}
              {!isSupervisor && <th className="py-2.5 px-3 text-right">Earned Value</th>}
              <th className="py-2.5 px-3 min-w-[120px]">Remarks</th>
              <th className="py-2.5 px-3">Audit Status</th>
              <th className="py-2.5 px-3 w-10" />
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 text-xs">
            {activeProject.dailyWorkLogs.map((w) => {
              const matchedBoq = boqMap.get(w.boqCode);
              const rate = matchedBoq?.unitRate ?? w.unitRate ?? 0;
              const earned = rate * (Number(w.executedQty) || 0);
              const locked = isRowLocked(w.status, currentUser?.role);
              const unit: WorkUnit = w.unit || 'cumec';
              return (
                <tr key={w.id} className="hover:bg-stone-50/80">
                  <td className="py-2 px-2">
                    <input
                      type="date"
                      disabled={locked}
                      value={w.date}
                      onChange={(e) => updateDailyWork(w.id, { date: e.target.value })}
                      className={cellInput}
                    />
                  </td>
                  <td className="py-2 px-2">
                    <input
                      list="boq-manual-list"
                      disabled={locked}
                      value={w.boqCode}
                      onChange={(e) => updateDailyWork(w.id, { boqCode: e.target.value })}
                      placeholder="BOQ-01"
                      className={`${cellInput} font-mono font-semibold`}
                    />
                  </td>
                  <td className="py-2 px-2">
                    <input
                      list="work-category-list"
                      disabled={locked}
                      value={w.workCategory || ''}
                      onChange={(e) => updateDailyWork(w.id, { workCategory: e.target.value })}
                      placeholder="Excavation / Soling"
                      className={cellInput}
                    />
                  </td>
                  <td className="py-2 px-2">
                    <input
                      list="structure-type-list"
                      disabled={locked}
                      value={w.structureType || ''}
                      onChange={(e) => updateDailyWork(w.id, { structureType: e.target.value })}
                      placeholder="Drain / Wall"
                      className={cellInput}
                    />
                  </td>
                  <td className="py-2 px-2">
                    <select
                      disabled={locked}
                      value={unit}
                      onChange={(e) =>
                        handleDimChange(w, { unit: e.target.value as WorkUnit })
                      }
                      className={`${cellInput} font-semibold`}
                    >
                      <option value="cumec">cumec</option>
                      <option value="sqm">sqm</option>
                      <option value="rm">rm</option>
                      <option value="kg">kg</option>
                      <option value="nos">nos</option>
                    </select>
                  </td>
                  <td className="py-2 px-2">
                    <DecimalInput
                      disabled={locked}
                      decimals={2}
                      value={w.no ?? 1}
                      onChange={(v) => handleDimChange(w, { no: v })}
                      className={`${cellInput} text-right tabular-nums`}
                    />
                  </td>
                  <td className="py-2 px-2">
                    <DecimalInput
                      disabled={locked || unit === 'kg' || unit === 'nos'}
                      decimals={2}
                      value={w.length ?? 0}
                      onChange={(v) => handleDimChange(w, { length: v })}
                      className={`${cellInput} text-right tabular-nums`}
                    />
                  </td>
                  <td className="py-2 px-2">
                    <DecimalInput
                      disabled={locked || unit === 'rm' || unit === 'kg' || unit === 'nos'}
                      decimals={2}
                      value={w.breadth ?? 0}
                      onChange={(v) => handleDimChange(w, { breadth: v })}
                      className={`${cellInput} text-right tabular-nums`}
                    />
                  </td>
                  <td className="py-2 px-2">
                    <DecimalInput
                      disabled={locked || unit !== 'cumec'}
                      decimals={2}
                      value={w.height ?? 0}
                      onChange={(v) => handleDimChange(w, { height: v })}
                      className={`${cellInput} text-right tabular-nums`}
                    />
                  </td>
                  <td className="py-2 px-3 text-right font-bold tabular-nums text-emerald-700">
                    {Number(w.executedQty || 0).toFixed(2)}
                  </td>
                  {!isSupervisor && (
                    <td className="py-2 px-2">
                      <DecimalInput
                        disabled={Boolean(matchedBoq)}
                        decimals={2}
                        value={rate}
                        onChange={(v) => updateDailyWork(w.id, { unitRate: v })}
                        className={`${cellInput} text-right tabular-nums`}
                      />
                    </td>
                  )}
                  {!isSupervisor && (
                    <td className="py-2 px-3 text-right font-bold tabular-nums text-slate-900">
                      {formatNPR(earned)}
                    </td>
                  )}
                  <td className="py-2 px-2">
                    <input
                      disabled={locked}
                      value={w.remarks}
                      onChange={(e) => updateDailyWork(w.id, { remarks: e.target.value })}
                      className={cellInput}
                    />
                  </td>
                  <td className="py-2 px-2">
                    <WorkflowCell collection="dailyWorkLogs" entry={w} />
                  </td>
                  <td className="py-2 px-2 text-center">
                    {!locked && (
                      <button
                        onClick={() => deleteDailyWork(w.id)}
                        className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function LaborLogTable() {
  const { currentUser } = useAuth();
  const { activeProject, activeSummary, addLaborLog, updateLaborLog, deleteLaborLog } = useProjects();
  if (!activeProject || !activeSummary) return null;
  const defaultCode = activeProject.boqItems[0]?.code || 'BOQ-01';
  const isSupervisor = currentUser?.role === 'supervisor';

  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
      <div className="px-5 py-4 border-b border-stone-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Daily Manpower &amp; Labor Cost Log</h3>
          <p className="text-xs text-slate-500">
            Regular Wages + Overtime (OT) auto-calculate for verification and approval.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <BulkReviewBar collection="laborLogs" entries={activeProject.laborLogs} />
          {!isSupervisor && (
            <button
              onClick={() => exportSectionCsv('labor', activeProject, activeSummary)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-slate-700 text-xs font-semibold cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>CSV</span>
            </button>
          )}
          <button
            onClick={() =>
              addLaborLog({
                date: TODAY,
                boqCode: defaultCode,
                category: 'Site Helper',
                skillType: 'Unskilled',
                headcount: 4,
                dailyRate: 850,
                otHours: 0,
                otRate: 0,
                remarks: '',
              })
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Log Labor</span>
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-stone-50 border-b border-stone-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              <th className="py-2.5 px-3 w-32">Date</th>
              <th className="py-2.5 px-3 w-28">BOQ</th>
              <th className="py-2.5 px-3 min-w-[150px]">Labor Category</th>
              <th className="py-2.5 px-3 w-28">Skill</th>
              <th className="py-2.5 px-3 text-right w-20">Nos</th>
              <th className="py-2.5 px-3 text-right w-24">Daily Rate</th>
              <th className="py-2.5 px-3 text-right w-20">OT Hrs</th>
              <th className="py-2.5 px-3 text-right w-20">OT Rate</th>
              <th className="py-2.5 px-3 text-right">Total Cost</th>
              <th className="py-2.5 px-3 min-w-[120px]">Remarks</th>
              <th className="py-2.5 px-3">Audit Status</th>
              <th className="py-2.5 px-3 w-10" />
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 text-xs">
            {activeProject.laborLogs.map((l) => {
              const calc = calcLaborCost(l);
              const locked = isRowLocked(l.status, currentUser?.role);
              return (
                <tr key={l.id} className="hover:bg-stone-50/80">
                  <td className="py-2 px-2">
                    <input
                      type="date"
                      disabled={locked}
                      value={l.date}
                      onChange={(e) => updateLaborLog(l.id, { date: e.target.value })}
                      className={cellInput}
                    />
                  </td>
                  <td className="py-2 px-2">
                    <select
                      disabled={locked}
                      value={l.boqCode}
                      onChange={(e) => updateLaborLog(l.id, { boqCode: e.target.value })}
                      className={`${cellInput} font-mono`}
                    >
                      {activeProject.boqItems.map((b) => (
                        <option key={b.id} value={b.code}>
                          {b.code}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-2 px-2">
                    <input
                      disabled={locked}
                      value={l.category}
                      onChange={(e) => updateLaborLog(l.id, { category: e.target.value })}
                      className={cellInput}
                    />
                  </td>
                  <td className="py-2 px-2">
                    <select
                      disabled={locked}
                      value={l.skillType}
                      onChange={(e) => updateLaborLog(l.id, { skillType: e.target.value as SkillType })}
                      className={cellInput}
                    >
                      <option value="Skilled">Skilled</option>
                      <option value="Unskilled">Unskilled</option>
                    </select>
                  </td>
                  <td className="py-2 px-2">
                    <DecimalInput
                      disabled={locked}
                      decimals={0}
                      value={l.headcount}
                      onChange={(v) => updateLaborLog(l.id, { headcount: v })}
                      className={`${cellInput} text-right tabular-nums`}
                    />
                  </td>
                  <td className="py-2 px-2">
                    <DecimalInput
                      disabled={locked}
                      value={l.dailyRate}
                      onChange={(v) => updateLaborLog(l.id, { dailyRate: v })}
                      className={`${cellInput} text-right tabular-nums`}
                    />
                  </td>
                  <td className="py-2 px-2">
                    <DecimalInput
                      disabled={locked}
                      value={l.otHours}
                      onChange={(v) => updateLaborLog(l.id, { otHours: v })}
                      className={`${cellInput} text-right tabular-nums`}
                    />
                  </td>
                  <td className="py-2 px-2">
                    <DecimalInput
                      disabled={locked}
                      value={l.otRate}
                      onChange={(v) => updateLaborLog(l.id, { otRate: v })}
                      className={`${cellInput} text-right tabular-nums`}
                    />
                  </td>
                  <td className="py-2 px-3 text-right font-bold tabular-nums text-slate-900">
                    {formatNPR(calc.totalCost)}
                  </td>
                  <td className="py-2 px-2">
                    <input
                      disabled={locked}
                      value={l.remarks}
                      onChange={(e) => updateLaborLog(l.id, { remarks: e.target.value })}
                      className={cellInput}
                    />
                  </td>
                  <td className="py-2 px-2">
                    <WorkflowCell collection="laborLogs" entry={l} />
                  </td>
                  <td className="py-2 px-2 text-center">
                    {!locked && (
                      <button
                        onClick={() => deleteLaborLog(l.id)}
                        className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function MaterialLogTable() {
  const { currentUser } = useAuth();
  const { activeProject, activeSummary, addMaterialLog, updateMaterialLog, deleteMaterialLog } =
    useProjects();
  if (!activeProject || !activeSummary) return null;
  const defaultCode = activeProject.boqItems[0]?.code || 'BOQ-01';
  const isSupervisor = currentUser?.role === 'supervisor';

  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
      <div className="px-5 py-4 border-b border-stone-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Material Consumption &amp; Challan Log</h3>
          <p className="text-xs text-slate-500">
            Track cement, sand, aggregate, boulder, and rebar with transport &amp; challan numbers.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <BulkReviewBar collection="materialLogs" entries={activeProject.materialLogs} />
          {!isSupervisor && (
            <button
              onClick={() => exportSectionCsv('material', activeProject, activeSummary)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-slate-700 text-xs font-semibold cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>CSV</span>
            </button>
          )}
          <button
            onClick={() =>
              addMaterialLog({
                date: TODAY,
                boqCode: defaultCode,
                materialName: 'OPC Cement (50kg Bag)',
                unit: 'bag',
                quantity: 20,
                unitRate: 760,
                transportCost: 500,
                supplierChallan: 'Challan #',
              })
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Log Material</span>
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-stone-50 border-b border-stone-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              <th className="py-2.5 px-3 w-32">Date</th>
              <th className="py-2.5 px-3 w-28">BOQ</th>
              <th className="py-2.5 px-3 min-w-[170px]">Material Name</th>
              <th className="py-2.5 px-3 w-20">Unit</th>
              <th className="py-2.5 px-3 text-right w-22">Qty</th>
              <th className="py-2.5 px-3 text-right w-24">Rate</th>
              <th className="py-2.5 px-3 text-right w-24">Transport</th>
              <th className="py-2.5 px-3 text-right">Total Cost</th>
              <th className="py-2.5 px-3 min-w-[150px]">Supplier / Challan</th>
              <th className="py-2.5 px-3">Audit Status</th>
              <th className="py-2.5 px-3 w-10" />
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 text-xs">
            {activeProject.materialLogs.map((m) => {
              const calc = calcMaterialCost(m);
              const locked = isRowLocked(m.status, currentUser?.role);
              return (
                <tr key={m.id} className="hover:bg-stone-50/80">
                  <td className="py-2 px-2">
                    <input
                      type="date"
                      disabled={locked}
                      value={m.date}
                      onChange={(e) => updateMaterialLog(m.id, { date: e.target.value })}
                      className={cellInput}
                    />
                  </td>
                  <td className="py-2 px-2">
                    <select
                      disabled={locked}
                      value={m.boqCode}
                      onChange={(e) => updateMaterialLog(m.id, { boqCode: e.target.value })}
                      className={`${cellInput} font-mono`}
                    >
                      {activeProject.boqItems.map((b) => (
                        <option key={b.id} value={b.code}>
                          {b.code}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-2 px-2">
                    <input
                      disabled={locked}
                      value={m.materialName}
                      onChange={(e) => updateMaterialLog(m.id, { materialName: e.target.value })}
                      className={cellInput}
                    />
                  </td>
                  <td className="py-2 px-2">
                    <input
                      disabled={locked}
                      value={m.unit}
                      onChange={(e) => updateMaterialLog(m.id, { unit: e.target.value })}
                      className={cellInput}
                    />
                  </td>
                  <td className="py-2 px-2">
                    <DecimalInput
                      disabled={locked}
                      value={m.quantity}
                      onChange={(v) => updateMaterialLog(m.id, { quantity: v })}
                      className={`${cellInput} text-right tabular-nums`}
                    />
                  </td>
                  <td className="py-2 px-2">
                    <DecimalInput
                      disabled={locked}
                      value={m.unitRate}
                      onChange={(v) => updateMaterialLog(m.id, { unitRate: v })}
                      className={`${cellInput} text-right tabular-nums`}
                    />
                  </td>
                  <td className="py-2 px-2">
                    <DecimalInput
                      disabled={locked}
                      value={m.transportCost}
                      onChange={(v) => updateMaterialLog(m.id, { transportCost: v })}
                      className={`${cellInput} text-right tabular-nums`}
                    />
                  </td>
                  <td className="py-2 px-3 text-right font-bold tabular-nums text-slate-900">
                    {formatNPR(calc.totalCost)}
                  </td>
                  <td className="py-2 px-2">
                    <input
                      disabled={locked}
                      value={m.supplierChallan}
                      onChange={(e) => updateMaterialLog(m.id, { supplierChallan: e.target.value })}
                      className={cellInput}
                    />
                  </td>
                  <td className="py-2 px-2">
                    <WorkflowCell collection="materialLogs" entry={m} />
                  </td>
                  <td className="py-2 px-2 text-center">
                    {!locked && (
                      <button
                        onClick={() => deleteMaterialLog(m.id)}
                        className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function MachineFuelTable() {
  const { currentUser } = useAuth();
  const { activeProject, activeSummary, addMachineFuelLog, updateMachineFuelLog, deleteMachineFuelLog } =
    useProjects();
  if (!activeProject || !activeSummary) return null;
  const defaultCode = activeProject.boqItems[0]?.code || 'BOQ-01';
  const isSupervisor = currentUser?.role === 'supervisor';

  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
      <div className="px-5 py-4 border-b border-stone-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Machinery, Equipment &amp; Fuel Log</h3>
          <p className="text-xs text-slate-500">
            Tracks equipment rental (Hourly / Daily / Per Trip) separately from diesel/fuel liters.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <BulkReviewBar collection="machineFuelLogs" entries={activeProject.machineFuelLogs} />
          {!isSupervisor && (
            <button
              onClick={() => exportSectionCsv('machine-fuel', activeProject, activeSummary)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-slate-700 text-xs font-semibold cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>CSV</span>
            </button>
          )}
          <button
            onClick={() =>
              addMachineFuelLog({
                date: TODAY,
                boqCode: defaultCode,
                machineName: 'Excavator (Hitachi 200)',
                billingBasis: 'Hourly',
                units: 6,
                rentalRate: 2800,
                operatorCost: 0,
                fuelLiters: 75,
                fuelRate: 152,
              })
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Log Machine/Fuel</span>
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-stone-50 border-b border-stone-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              <th className="py-2.5 px-3 w-32">Date</th>
              <th className="py-2.5 px-3 w-28">BOQ</th>
              <th className="py-2.5 px-3 min-w-[160px]">Machine / Equipment</th>
              <th className="py-2.5 px-3 w-28">Basis</th>
              <th className="py-2.5 px-3 text-right w-20">Units</th>
              <th className="py-2.5 px-3 text-right w-24">Rental Rate</th>
              <th className="py-2.5 px-3 text-right w-24">Operator</th>
              <th className="py-2.5 px-3 text-right w-20">Fuel (L)</th>
              <th className="py-2.5 px-3 text-right w-20">Fuel Rate</th>
              <th className="py-2.5 px-3 text-right">Combined</th>
              <th className="py-2.5 px-3">Audit Status</th>
              <th className="py-2.5 px-3 w-10" />
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 text-xs">
            {activeProject.machineFuelLogs.map((mf) => {
              const calc = calcMachineFuelCost(mf);
              const locked = isRowLocked(mf.status, currentUser?.role);
              return (
                <tr key={mf.id} className="hover:bg-stone-50/80">
                  <td className="py-2 px-2">
                    <input
                      type="date"
                      disabled={locked}
                      value={mf.date}
                      onChange={(e) => updateMachineFuelLog(mf.id, { date: e.target.value })}
                      className={cellInput}
                    />
                  </td>
                  <td className="py-2 px-2">
                    <select
                      disabled={locked}
                      value={mf.boqCode}
                      onChange={(e) => updateMachineFuelLog(mf.id, { boqCode: e.target.value })}
                      className={`${cellInput} font-mono`}
                    >
                      {activeProject.boqItems.map((b) => (
                        <option key={b.id} value={b.code}>
                          {b.code}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-2 px-2">
                    <input
                      disabled={locked}
                      value={mf.machineName}
                      onChange={(e) => updateMachineFuelLog(mf.id, { machineName: e.target.value })}
                      className={cellInput}
                    />
                  </td>
                  <td className="py-2 px-2">
                    <select
                      disabled={locked}
                      value={mf.billingBasis}
                      onChange={(e) =>
                        updateMachineFuelLog(mf.id, { billingBasis: e.target.value as BillingBasis })
                      }
                      className={cellInput}
                    >
                      <option value="Hourly">Hourly</option>
                      <option value="Daily">Daily</option>
                      <option value="Per Trip">Per Trip</option>
                    </select>
                  </td>
                  <td className="py-2 px-2">
                    <DecimalInput
                      disabled={locked}
                      value={mf.units}
                      onChange={(v) => updateMachineFuelLog(mf.id, { units: v })}
                      className={`${cellInput} text-right tabular-nums`}
                    />
                  </td>
                  <td className="py-2 px-2">
                    <DecimalInput
                      disabled={locked}
                      value={mf.rentalRate}
                      onChange={(v) => updateMachineFuelLog(mf.id, { rentalRate: v })}
                      className={`${cellInput} text-right tabular-nums`}
                    />
                  </td>
                  <td className="py-2 px-2">
                    <DecimalInput
                      disabled={locked}
                      value={mf.operatorCost}
                      onChange={(v) => updateMachineFuelLog(mf.id, { operatorCost: v })}
                      className={`${cellInput} text-right tabular-nums`}
                    />
                  </td>
                  <td className="py-2 px-2">
                    <DecimalInput
                      disabled={locked}
                      value={mf.fuelLiters}
                      onChange={(v) => updateMachineFuelLog(mf.id, { fuelLiters: v })}
                      className={`${cellInput} text-right tabular-nums`}
                    />
                  </td>
                  <td className="py-2 px-2">
                    <DecimalInput
                      disabled={locked}
                      value={mf.fuelRate}
                      onChange={(v) => updateMachineFuelLog(mf.id, { fuelRate: v })}
                      className={`${cellInput} text-right tabular-nums`}
                    />
                  </td>
                  <td className="py-2 px-3 text-right font-bold tabular-nums text-slate-900">
                    {formatNPR(calc.combinedCost)}
                  </td>
                  <td className="py-2 px-2">
                    <WorkflowCell collection="machineFuelLogs" entry={mf} />
                  </td>
                  <td className="py-2 px-2 text-center">
                    {!locked && (
                      <button
                        onClick={() => deleteMachineFuelLog(mf.id)}
                        className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function FoodMiscTable() {
  const { currentUser } = useAuth();
  const { activeProject, activeSummary, addFoodMiscLog, updateFoodMiscLog, deleteFoodMiscLog } =
    useProjects();
  if (!activeProject || !activeSummary) return null;
  const isSupervisor = currentUser?.role === 'supervisor';

  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
      <div className="px-5 py-4 border-b border-stone-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Fooding, Lodging &amp; Petty Cash Misc Log</h3>
          <p className="text-xs text-slate-500">
            Track site mess/khaja, camp groceries, safety gear, and local petty cash vouchers.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <BulkReviewBar collection="foodMiscLogs" entries={activeProject.foodMiscLogs} />
          {!isSupervisor && (
            <button
              onClick={() => exportSectionCsv('food-misc', activeProject, activeSummary)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-slate-700 text-xs font-semibold cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>CSV</span>
            </button>
          )}
          <button
            onClick={() =>
              addFoodMiscLog({
                date: TODAY,
                expenseType: 'Fooding & Lodging',
                description: 'Site Mess Khaja & Tea',
                quantity: 10,
                unitRate: 180,
                voucher: 'Petty Cash',
                remarks: '',
              })
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Log Expense</span>
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-stone-50 border-b border-stone-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              <th className="py-2.5 px-3 w-32">Date</th>
              <th className="py-2.5 px-3 w-40">Expense Type</th>
              <th className="py-2.5 px-3 min-w-[190px]">Description / Particular</th>
              <th className="py-2.5 px-3 text-right w-20">Qty/Nos</th>
              <th className="py-2.5 px-3 text-right w-24">Unit Rate</th>
              <th className="py-2.5 px-3 text-right">Total Amount</th>
              <th className="py-2.5 px-3 w-32">Voucher</th>
              <th className="py-2.5 px-3 min-w-[120px]">Remarks</th>
              <th className="py-2.5 px-3">Audit Status</th>
              <th className="py-2.5 px-3 w-10" />
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 text-xs">
            {activeProject.foodMiscLogs.map((f) => {
              const total = calcFoodMiscCost(f);
              const locked = isRowLocked(f.status, currentUser?.role);
              return (
                <tr key={f.id} className="hover:bg-stone-50/80">
                  <td className="py-2 px-2">
                    <input
                      type="date"
                      disabled={locked}
                      value={f.date}
                      onChange={(e) => updateFoodMiscLog(f.id, { date: e.target.value })}
                      className={cellInput}
                    />
                  </td>
                  <td className="py-2 px-2">
                    <select
                      disabled={locked}
                      value={f.expenseType}
                      onChange={(e) =>
                        updateFoodMiscLog(f.id, { expenseType: e.target.value as MiscExpenseType })
                      }
                      className={cellInput}
                    >
                      <option value="Fooding & Lodging">Fooding &amp; Lodging</option>
                      <option value="Miscellaneous">Miscellaneous</option>
                    </select>
                  </td>
                  <td className="py-2 px-2">
                    <input
                      disabled={locked}
                      value={f.description}
                      onChange={(e) => updateFoodMiscLog(f.id, { description: e.target.value })}
                      className={cellInput}
                    />
                  </td>
                  <td className="py-2 px-2">
                    <DecimalInput
                      disabled={locked}
                      value={f.quantity}
                      onChange={(v) => updateFoodMiscLog(f.id, { quantity: v })}
                      className={`${cellInput} text-right tabular-nums`}
                    />
                  </td>
                  <td className="py-2 px-2">
                    <DecimalInput
                      disabled={locked}
                      value={f.unitRate}
                      onChange={(v) => updateFoodMiscLog(f.id, { unitRate: v })}
                      className={`${cellInput} text-right tabular-nums`}
                    />
                  </td>
                  <td className="py-2 px-3 text-right font-bold tabular-nums text-slate-900">
                    {formatNPR(total)}
                  </td>
                  <td className="py-2 px-2">
                    <input
                      disabled={locked}
                      value={f.voucher}
                      onChange={(e) => updateFoodMiscLog(f.id, { voucher: e.target.value })}
                      className={cellInput}
                    />
                  </td>
                  <td className="py-2 px-2">
                    <input
                      disabled={locked}
                      value={f.remarks}
                      onChange={(e) => updateFoodMiscLog(f.id, { remarks: e.target.value })}
                      className={cellInput}
                    />
                  </td>
                  <td className="py-2 px-2">
                    <WorkflowCell collection="foodMiscLogs" entry={f} />
                  </td>
                  <td className="py-2 px-2 text-center">
                    {!locked && (
                      <button
                        onClick={() => deleteFoodMiscLog(f.id)}
                        className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
