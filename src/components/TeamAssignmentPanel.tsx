'use client';

import React, { useState } from 'react';
import { Check, CheckCircle2, Copy, HardHat, KeyRound, ShieldCheck, UserPlus, Users } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useProjects } from '@/context/ProjectContext';
import { UserRole } from '@/types/construction';

export function TeamAssignmentPanel() {
  const { currentCompany, companyStaff, createStaffByCompany } = useAuth();
  const { projects, activeProject, toggleStaffAssignment } = useProjects();

  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<Exclude<UserRole, 'company'>>('supervisor');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  if (!currentCompany) return null;

  const supervisors = companyStaff.filter((u) => u.role === 'supervisor');
  const engineers = companyStaff.filter((u) => u.role === 'engineer');

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(currentCompany.joinCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    const res = await createStaffByCompany({ name, email, phone, role, password });
    if (!res.ok) {
      setMsg({ type: 'err', text: res.error || 'Could not add staff' });
      return;
    }
    setMsg({
      type: 'ok',
      text: `${res.user?.name} added as ${role === 'supervisor' ? 'Site Supervisor' : 'Site Engineer'}.`,
    });
    setName('');
    setEmail('');
    setPhone('');
    setPassword('');
  };

  return (
    <div className="space-y-6">
      {/* Company Join Code Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-400">
            <KeyRound className="w-3.5 h-3.5" />
            <span>Company Staff Onboarding Code</span>
          </div>
          <h3 className="text-lg font-bold">{currentCompany.name}</h3>
          <p className="text-xs text-slate-300">
            Share this code with your Site Supervisors &amp; Site Engineers so they can register at{' '}
            <span className="font-mono text-amber-300">/register?type=staff</span>.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 shrink-0">
          <span className="font-mono text-lg font-extrabold tracking-widest text-amber-400">
            {currentCompany.joinCode}
          </span>
          <button
            onClick={handleCopyCode}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-xs font-semibold cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Direct Add Staff Form */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-stone-200 p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <UserPlus className="w-4 h-4 text-amber-600" />
            <h3 className="text-sm font-bold text-slate-900">Add Site Supervisor or Engineer</h3>
          </div>

          {msg && (
            <div
              className={`mb-4 px-3.5 py-2.5 rounded-xl text-xs font-medium border ${
                msg.type === 'ok'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border-rose-200 text-rose-700'
              }`}
            >
              {msg.text}
            </div>
          )}

          <form onSubmit={handleAddStaff} className="space-y-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Role *</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as Exclude<UserRole, 'company'>)}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white focus:outline-none focus:ring-2 focus:ring-amber-600 font-semibold"
              >
                <option value="supervisor">Site Supervisor (Data Entry)</option>
                <option value="engineer">Site Engineer (Verify Entries)</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Full Name *</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Hari Bahadur Magar"
                className="w-full px-3 py-2 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Email *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="staff@company.com"
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-600"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Phone</label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="98XXXXXXXX"
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-600"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Temporary Password *</label>
              <input
                type="password"
                required
                minLength={4}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 4 characters"
                className="w-full px-3 py-2 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-600"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs cursor-pointer"
            >
              Create Staff Account
            </button>
          </form>
        </div>

        {/* Project Assignment Matrix */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-stone-200 p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-amber-600" />
              <h3 className="text-sm font-bold text-slate-900">
                Assign Staff to Project{activeProject ? `: ${activeProject.contractId}` : ''}
              </h3>
            </div>
            <span className="text-xs text-slate-500">
              {supervisors.length} Supervisor(s) · {engineers.length} Engineer(s)
            </span>
          </div>

          {!activeProject ? (
            <div className="p-8 text-center text-xs text-slate-400 border border-dashed border-stone-200 rounded-xl">
              Create a project first to assign Site Supervisors and Site Engineers.
            </div>
          ) : companyStaff.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400 border border-dashed border-stone-200 rounded-xl">
              No supervisors or engineers registered under {currentCompany.name} yet. Add one on the left or share your Join Code.
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {/* Supervisors */}
              <div className="rounded-xl border border-stone-200 p-4 space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                  <HardHat className="w-3.5 h-3.5 text-amber-600" />
                  <span>Site Supervisors (Data Entry)</span>
                </div>
                {supervisors.length === 0 ? (
                  <p className="text-xs text-slate-400">No supervisors added yet.</p>
                ) : (
                  <div className="space-y-2">
                    {supervisors.map((sup) => {
                      const assigned = activeProject.assignedSupervisorIds.includes(sup.id);
                      return (
                        <label
                          key={sup.id}
                          className={`flex items-center justify-between p-2.5 rounded-lg border text-xs cursor-pointer transition-colors ${
                            assigned ? 'bg-amber-50 border-amber-300' : 'bg-stone-50 border-stone-200'
                          }`}
                        >
                          <div>
                            <div className="font-semibold text-slate-900">{sup.name}</div>
                            <div className="text-[11px] text-slate-500">{sup.email}</div>
                          </div>
                          <input
                            type="checkbox"
                            checked={assigned}
                            onChange={() => toggleStaffAssignment(activeProject.id, sup.id, 'supervisor')}
                            className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500"
                          />
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Engineers */}
              <div className="rounded-xl border border-stone-200 p-4 space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                  <ShieldCheck className="w-3.5 h-3.5 text-sky-600" />
                  <span>Site Engineers (Verify)</span>
                </div>
                {engineers.length === 0 ? (
                  <p className="text-xs text-slate-400">No engineers added yet.</p>
                ) : (
                  <div className="space-y-2">
                    {engineers.map((eng) => {
                      const assigned = activeProject.assignedEngineerIds.includes(eng.id);
                      return (
                        <label
                          key={eng.id}
                          className={`flex items-center justify-between p-2.5 rounded-lg border text-xs cursor-pointer transition-colors ${
                            assigned ? 'bg-sky-50 border-sky-300' : 'bg-stone-50 border-stone-200'
                          }`}
                        >
                          <div>
                            <div className="font-semibold text-slate-900">{eng.name}</div>
                            <div className="text-[11px] text-slate-500">{eng.email}</div>
                          </div>
                          <input
                            type="checkbox"
                            checked={assigned}
                            onChange={() => toggleStaffAssignment(activeProject.id, eng.id, 'engineer')}
                            className="w-4 h-4 rounded text-sky-600 focus:ring-sky-500"
                          />
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {projects.length > 0 && (
            <div className="pt-2 border-t border-stone-100 text-[11px] text-slate-500 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Assigned staff immediately see this project in their own workspace upon sign-in.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
