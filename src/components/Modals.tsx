'use client';

import React, { useState } from 'react';
import { Check, Copy, FileSpreadsheet, FileText, HardHat, Mail, Send, ShieldCheck, X } from 'lucide-react';
import { Project, ProjectSummary } from '@/types/construction';
import { buildHeadOfficeShareText, exportHeadOfficePdf, exportSectionCsv } from '@/lib/exports';
import { useAuth } from '@/context/AuthContext';

export function ShareHeadOfficeModal({
  open,
  onClose,
  project,
  summary,
}: {
  open: boolean;
  onClose: () => void;
  project: Project;
  summary: ProjectSummary;
}) {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const shareText = buildHeadOfficeShareText(project, summary);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const mailtoHref = `mailto:?subject=${encodeURIComponent(
    `Site Progress & Cost Report - ${project.name} (${project.contractId})`
  )}&body=${encodeURIComponent(shareText)}`;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl border border-slate-200 max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
              <Send className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Share Report to Head Office</h3>
              <p className="text-xs text-slate-500">{project.contractId} — Real-Time Summary</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
            <pre className="text-xs font-mono text-slate-700 whitespace-pre-wrap leading-relaxed">
              {shareText}
            </pre>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <button
              onClick={handleCopy}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copied for WhatsApp!' : 'Copy WhatsApp Summary'}</span>
            </button>

            <a
              href={mailtoHref}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors"
            >
              <Mail className="w-4 h-4" />
              <span>Send via Email Client</span>
            </a>

            <button
              onClick={() => exportHeadOfficePdf(project, summary)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              <span>Download Head Office PDF</span>
            </button>

            <button
              onClick={() => exportSectionCsv('daily-comparison', project, summary)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Download Daily P&amp;L CSV</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function NewProjectModal({
  open,
  onClose,
  onCreate,
}: {
  open: boolean;
  onClose: () => void;
  onCreate: (data: {
    name: string;
    contractId: string;
    client: string;
    location: string;
    duration: string;
    supervisorName: string;
    subEngineerName: string;
    targetMarginPct: number;
    assignedSupervisorIds?: string[];
    assignedEngineerIds?: string[];
  }) => void;
}) {
  const { companyStaff } = useAuth();
  const supervisors = companyStaff.filter((s) => s.role === 'supervisor');
  const engineers = companyStaff.filter((s) => s.role === 'engineer');

  const [name, setName] = useState('');
  const [contractId, setContractId] = useState('');
  const [client, setClient] = useState('');
  const [location, setLocation] = useState('');
  const [duration, setDuration] = useState('6 Months (180 Days)');
  const [supervisorName, setSupervisorName] = useState('');
  const [subEngineerName, setSubEngineerName] = useState('');
  const [targetMarginPct, setTargetMarginPct] = useState(15);
  const [selSupervisors, setSelSupervisors] = useState<string[]>([]);
  const [selEngineers, setSelEngineers] = useState<string[]>([]);

  if (!open) return null;

  const toggleId = (list: string[], setList: (v: string[]) => void, id: string) => {
    setList(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !contractId.trim()) return;
    const firstSupName = supervisors.find((s) => selSupervisors.includes(s.id))?.name;
    const firstEngName = engineers.find((e) => selEngineers.includes(e.id))?.name;
    onCreate({
      name: name.trim(),
      contractId: contractId.trim(),
      client: client.trim() || 'Municipal Infrastructure Office',
      location: location.trim() || 'Nepal',
      duration: duration.trim() || '6 Months',
      supervisorName: supervisorName.trim() || firstSupName || 'Site Supervisor',
      subEngineerName: subEngineerName.trim() || firstEngName || 'Site Engineer',
      targetMarginPct: Number(targetMarginPct) || 15,
      assignedSupervisorIds: selSupervisors,
      assignedEngineerIds: selEngineers,
    });
    setName('');
    setContractId('');
    setClient('');
    setLocation('');
    setSupervisorName('');
    setSubEngineerName('');
    setSelSupervisors([]);
    setSelEngineers([]);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">Create Separate Project Workspace</h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-sm">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Project Name *</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Lumbini Ward-3 Culvert & Road Upgrading"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Contract / BOQ ID *</label>
              <input
                required
                value={contractId}
                onChange={(e) => setContractId(e.target.value)}
                placeholder="e.g., NCB-2083/84-09"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Target Margin %</label>
              <input
                type="number"
                value={targetMarginPct}
                onChange={(e) => setTargetMarginPct(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Client / Municipality</label>
              <input
                value={client}
                onChange={(e) => setClient(e.target.value)}
                placeholder="Rural Municipality"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Site Location</label>
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Palpa / Rupandehi"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Site Supervisor</label>
              <input
                value={supervisorName}
                onChange={(e) => setSupervisorName(e.target.value)}
                placeholder="Supervisor Name"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Sub-Engineer</label>
              <input
                value={subEngineerName}
                onChange={(e) => setSubEngineerName(e.target.value)}
                placeholder="Sub-Engineer Name"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Contract Duration</label>
            <input
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          {companyStaff.length > 0 && (
            <div className="rounded-xl bg-stone-50 border border-stone-200 p-3.5 space-y-2.5">
              <div className="text-xs font-bold text-slate-800">Quick Assign Team (Optional)</div>
              {supervisors.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {supervisors.map((s) => {
                    const active = selSupervisors.includes(s.id);
                    return (
                      <button
                        type="button"
                        key={s.id}
                        onClick={() => toggleId(selSupervisors, setSelSupervisors, s.id)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer ${
                          active
                            ? 'bg-amber-600 text-white border-amber-600'
                            : 'bg-white text-slate-700 border-stone-300'
                        }`}
                      >
                        <HardHat className="w-3 h-3" />
                        <span>{s.name}</span>
                      </button>
                    );
                  })}
                </div>
              )}
              {engineers.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {engineers.map((e) => {
                    const active = selEngineers.includes(e.id);
                    return (
                      <button
                        type="button"
                        key={e.id}
                        onClick={() => toggleId(selEngineers, setSelEngineers, e.id)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer ${
                          active
                            ? 'bg-sky-600 text-white border-sky-600'
                            : 'bg-white text-slate-700 border-stone-300'
                        }`}
                      >
                        <ShieldCheck className="w-3 h-3" />
                        <span>{e.name}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer"
            >
              Create Project
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
