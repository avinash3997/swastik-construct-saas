'use client';

import React, { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BarChart3,
  Building2,
  CheckCircle2,
  Copy,
  Database,
  Download,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  Globe,
  HardHat,
  KeyRound,
  LayoutTemplate,
  Lock,
  LogOut,
  Plus,
  RotateCcw,
  Save,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Upload,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { useAuth } from '@/context/AuthContext';
import { useProjects } from '@/context/ProjectContext';
import { useCms } from '@/context/CmsContext';
import { computeProjectSummary, formatNPR } from '@/lib/calculations';
import { exportHeadOfficePdf, exportSectionCsv } from '@/lib/exports';
import { CmsFaq, CmsFeature, CmsStep, UserRole } from '@/types/construction';

type AdminTab = 'reports' | 'cms' | 'data' | 'users';

export default function AdminPortalPage() {
  const {
    hydrated,
    companies,
    users,
    currentUser,
    adminExists,
    setupPlatformAdmin,
    createUserByAdmin,
    updateUserByAdmin,
    deleteUserByAdmin,
    deleteCompanyByAdmin,
    importAuthSnapshot,
    login,
    logout,
  } = useAuth();
  const { allProjects, deleteProjectByAdmin, importProjectsSnapshot } = useProjects();
  const { cms, updateCms, resetCms } = useCms();

  // Gate states
  const [setupName, setSetupName] = useState('Platform Super Admin');
  const [setupEmail, setSetupEmail] = useState('');
  const [setupPhone, setSetupPhone] = useState('');
  const [setupPassword, setSetupPassword] = useState('');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Admin workspace states
  const [activeTab, setActiveTab] = useState<AdminTab>('reports');
  const [reportFilterCompany, setReportFilterCompany] = useState<string>('ALL');
  const [reportSearch, setReportSearch] = useState('');

  // CMS local draft
  const [cmsDraft, setCmsDraft] = useState(cms);
  const [cmsSavedMsg, setCmsSavedMsg] = useState('');
  // Keep draft in sync on initial hydrate if not yet modified
  const [cmsSynced, setCmsSynced] = useState(false);
  if (!cmsSynced && cms.updatedAt !== cmsDraft.updatedAt && cmsSavedMsg === '') {
    setCmsDraft(cms);
    setCmsSynced(true);
  }

  // Data management
  const [dataNotice, setDataNotice] = useState('');
  const fileImportRef = useRef<HTMLInputElement>(null);

  // User management
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState<'ALL' | UserRole>('ALL');
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPhone, setNewUserPhone] = useState('');
  const [newUserRole, setNewUserRole] = useState<UserRole>('supervisor');
  const [newUserCompanyId, setNewUserCompanyId] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [userNotice, setUserNotice] = useState('');
  const [copiedCode, setCopiedCode] = useState('');

  // Compute reports across ALL projects on the platform
  const projectAnalytics = useMemo(() => {
    const compMap = new Map(companies.map((c) => [c.id, c]));
    return allProjects.map((p) => ({
      project: p,
      company: compMap.get(p.companyId) || null,
      summary: computeProjectSummary(p),
    }));
  }, [allProjects, companies]);

  const filteredReports = useMemo(() => {
    return projectAnalytics.filter(({ project, company }) => {
      if (reportFilterCompany !== 'ALL' && project.companyId !== reportFilterCompany) return false;
      if (reportSearch.trim()) {
        const q = reportSearch.toLowerCase();
        const hit =
          project.name.toLowerCase().includes(q) ||
          project.contractId.toLowerCase().includes(q) ||
          (company?.name || '').toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [projectAnalytics, reportFilterCompany, reportSearch]);

  const globalTotals = useMemo(() => {
    return filteredReports.reduce(
      (acc, item) => {
        acc.contractValue += item.summary.totalContractBoqValue;
        acc.earnedValue += item.summary.earnedBoqValueToDate;
        acc.expense += item.summary.totalActualExpense;
        acc.net += item.summary.netProfitLoss;
        return acc;
      },
      { contractValue: 0, earnedValue: 0, expense: 0, net: 0 }
    );
  }, [filteredReports]);

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      if (userRoleFilter !== 'ALL' && u.role !== userRoleFilter) return false;
      if (userSearch.trim()) {
        const q = userSearch.toLowerCase();
        if (
          !u.name.toLowerCase().includes(q) &&
          !u.email.toLowerCase().includes(q) &&
          !u.phone.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [users, userRoleFilter, userSearch]);

  const dataStats = useMemo(() => {
    return allProjects.reduce(
      (acc, p) => {
        acc.boq += p.boqItems.length;
        acc.mb += p.mbEntries.length;
        acc.work += p.dailyWorkLogs.length;
        acc.labor += p.laborLogs.length;
        acc.material += p.materialLogs.length;
        acc.machine += p.machineFuelLogs.length;
        acc.food += p.foodMiscLogs.length;
        acc.docs += (p.documents || []).length;
        return acc;
      },
      { boq: 0, mb: 0, work: 0, labor: 0, material: 0, machine: 0, food: 0, docs: 0 }
    );
  }, [allProjects]);

  if (!hydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] text-sm text-slate-500">
        Loading Admin Console...
      </div>
    );
  }

  // Handle First-Time Platform Admin Setup
  const handleSetupAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    const res = await setupPlatformAdmin({
      name: setupName,
      email: setupEmail,
      phone: setupPhone,
      password: setupPassword,
    });
    setAuthLoading(false);
    if (!res.ok) setAuthError(res.error || 'Could not setup Platform Admin.');
  };

  // Handle Admin Sign In
  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    const res = await login(loginEmail, loginPassword);
    setAuthLoading(false);
    if (!res.ok) {
      setAuthError(res.error || 'Sign in failed.');
      return;
    }
    if (res.role !== 'admin') {
      setAuthError('This account is not a Platform Super Admin. Use the standard /dashboard workspace.');
    }
  };

  // Gate view when not signed in as Platform Admin
  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
        <header className="bg-white border-b border-slate-200">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
            <Link href="/" className="min-w-0">
              <BrandLogo size="sm" subtitle="Platform Super Admin Portal" />
            </Link>
            <div className="flex items-center gap-2">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-blue-700 px-3 py-2 rounded-xl border border-slate-200 bg-white"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Home</span>
              </Link>
              {currentUser && (
                <button
                  onClick={logout}
                  className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 px-3 py-2 rounded-xl cursor-pointer"
                >
                  Sign Out ({currentUser.role})
                </button>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
          <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-xl p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-sm">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-slate-900">
                  {adminExists ? 'Platform Admin Sign In' : 'Initialize Super Admin'}
                </h1>
                <p className="text-xs text-slate-500">
                  {adminExists
                    ? 'Authenticate to access All Reports, CMS, Data & User Management.'
                    : 'Create the first Super Admin account to manage CMS, Reports, Data & Users.'}
                </p>
              </div>
            </div>

            {authError && (
              <div className="px-4 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                {authError}
              </div>
            )}

            {!adminExists ? (
              <form onSubmit={handleSetupAdmin} className="space-y-3.5 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Admin Full Name *</label>
                  <input
                    required
                    value={setupName}
                    onChange={(e) => setSetupName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Super Admin Email *</label>
                  <input
                    type="email"
                    required
                    value={setupEmail}
                    onChange={(e) => setSetupEmail(e.target.value)}
                    placeholder="admin@swastikconstruct.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Phone (Optional)</label>
                  <input
                    value={setupPhone}
                    onChange={(e) => setSetupPhone(e.target.value)}
                    placeholder="98XXXXXXXX"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Password *</label>
                  <input
                    type="password"
                    required
                    minLength={4}
                    value={setupPassword}
                    onChange={(e) => setSetupPassword(e.target.value)}
                    placeholder="Min 4 characters"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm cursor-pointer"
                >
                  {authLoading ? 'Activating...' : 'Activate Super Admin Console'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleAdminLogin} className="space-y-3.5 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Admin Email *</label>
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="admin@swastikconstruct.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Password *</label>
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm cursor-pointer"
                >
                  {authLoading ? 'Signing in...' : 'Sign In to Admin Console'}
                </button>
              </form>
            )}
          </div>
        </main>
      </div>
    );
  }

  // Export Consolidated All-Reports CSV
  const handleExportConsolidatedCsv = () => {
    const headers = [
      'Company',
      'Contract ID',
      'Project Name',
      'Status',
      'Contract BOQ (NPR)',
      'Earned BOQ (NPR)',
      'Actual Expense (NPR)',
      'Net Profit/(Loss)',
      'Margin %',
    ];
    const rows = filteredReports.map(({ project, company, summary }) => [
      company?.name || project.companyId,
      project.contractId,
      project.name,
      project.status,
      summary.totalContractBoqValue.toFixed(2),
      summary.earnedBoqValueToDate.toFixed(2),
      summary.totalActualExpense.toFixed(2),
      summary.netProfitLoss.toFixed(2),
      summary.overallMarginPct.toFixed(1) + '%',
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
      .join('\r\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Swastik_Platform_All_Reports_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Export Full Platform JSON Backup
  const handleExportBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      version: 'swastik-erp-v2',
      companies,
      users,
      projects: allProjects,
      cms,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Swastik_Full_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setDataNotice('Complete JSON snapshot exported successfully.');
  };

  // Import JSON Backup
  const handleImportBackup = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (parsed.companies && parsed.users) {
        importAuthSnapshot({ companies: parsed.companies, users: parsed.users });
      }
      if (Array.isArray(parsed.projects)) {
        importProjectsSnapshot(parsed.projects);
      }
      if (parsed.cms) {
        updateCms(parsed.cms);
        setCmsDraft(parsed.cms);
      }
      setDataNotice(`Restored backup from ${file.name} (${parsed.projects?.length || 0} projects).`);
    } catch {
      setDataNotice('Invalid backup JSON file. Could not parse platform data.');
    } finally {
      if (fileImportRef.current) fileImportRef.current.value = '';
    }
  };

  const handleSaveCms = (e: React.FormEvent) => {
    e.preventDefault();
    updateCms(cmsDraft);
    setCmsSavedMsg('Homepage CMS & SEO settings saved and published live!');
    setTimeout(() => setCmsSavedMsg(''), 3500);
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setUserNotice('');
    const targetCompanyId = newUserCompanyId || companies[0]?.id || '';
    if (newUserRole !== 'admin' && !targetCompanyId) {
      setUserNotice('Please register at least one Construction Company before creating staff users.');
      return;
    }
    const res = await createUserByAdmin({
      companyId: targetCompanyId,
      name: newUserName,
      email: newUserEmail,
      phone: newUserPhone,
      role: newUserRole,
      password: newUserPassword,
    });
    if (!res.ok) {
      setUserNotice(res.error || 'Could not create user.');
      return;
    }
    setUserNotice(`Created ${newUserRole} account for ${newUserName}.`);
    setNewUserName('');
    setNewUserEmail('');
    setNewUserPhone('');
    setNewUserPassword('');
  };

  const navItems: Array<{ id: AdminTab; label: string; short: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'reports', label: 'All Reports & P&L', short: 'Reports', icon: BarChart3 },
    { id: 'cms', label: 'Homepage CMS & SEO', short: 'CMS', icon: LayoutTemplate },
    { id: 'data', label: 'Data & Backups', short: 'Data', icon: Database },
    { id: 'users', label: 'Users & Companies', short: 'Users', icon: Users },
  ];

  const maxChartVal = Math.max(
    1,
    ...filteredReports.flatMap((r) => [r.summary.earnedBoqValueToDate, r.summary.totalActualExpense])
  );

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-slate-900 overflow-x-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-slate-950 text-slate-200 border-r border-slate-900 z-30">
        <div className="h-16 px-4 flex items-center border-b border-slate-800/80">
          <Link href="/">
            <BrandLogo size="sm" dark subtitle="Super Admin Console" />
          </Link>
        </div>

        <nav className="flex-1 p-3 space-y-1.5">
          <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-slate-500">
            Platform Control
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
                  active
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}

          <div className="pt-4 mt-4 border-t border-slate-800/80 space-y-1">
            <Link
              href="/"
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:bg-slate-900 hover:text-white"
            >
              <Globe className="w-4 h-4 shrink-0" />
              <span>View Public Homepage</span>
            </Link>
          </div>
        </nav>

        <div className="p-3 border-t border-slate-800/80">
          <div className="flex items-center justify-between gap-2 px-2 py-1.5">
            <div className="min-w-0">
              <div className="text-xs font-bold text-white truncate">{currentUser.name}</div>
              <div className="text-[10px] text-blue-400 truncate">Platform Super Admin</div>
            </div>
            <button
              onClick={logout}
              className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-900 cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0 w-full">
        {/* Clean Solid Header */}
        <header className="sticky top-0 z-20 bg-white border-b border-slate-200 h-16 px-3 sm:px-6 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="lg:hidden min-w-0">
              <Link href="/">
                <BrandLogo size="sm" subtitle="Admin Console" />
              </Link>
            </div>
            <div className="hidden lg:block">
              <h1 className="text-sm font-bold text-slate-900">
                {navItems.find((n) => n.id === activeTab)?.label}
              </h1>
              <p className="text-[11px] text-slate-500">
                {companies.length} Companies · {users.length} Users · {allProjects.length} Projects
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/"
              className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700"
            >
              Live Site
            </Link>
            <button
              onClick={logout}
              className="lg:hidden p-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-600 hover:text-rose-600 cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        <main className="flex-1 max-w-[1320px] mx-auto px-3 sm:px-6 py-5 w-full space-y-5 pb-24 lg:pb-8">
          {/* ================= TAB 1: ALL REPORTS ================= */}
          {activeTab === 'reports' && (
            <div className="space-y-5">
              {/* Consolidated KPI Bento */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
                  <div className="text-[11px] font-semibold text-slate-500">Global Contract BOQ</div>
                  <div className="text-base sm:text-2xl font-extrabold font-mono text-slate-900 mt-1 truncate">
                    {formatNPR(globalTotals.contractValue)}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1">{filteredReports.length} Projects</div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
                  <div className="text-[11px] font-semibold text-slate-500">Total Earned BOQ</div>
                  <div className="text-base sm:text-2xl font-extrabold font-mono text-emerald-700 mt-1 truncate">
                    {formatNPR(globalTotals.earnedValue)}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1">Executed value</div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
                  <div className="text-[11px] font-semibold text-slate-500">Total Site Expense</div>
                  <div className="text-base sm:text-2xl font-extrabold font-mono text-blue-700 mt-1 truncate">
                    {formatNPR(globalTotals.expense)}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1">All cost ledgers</div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
                  <div className="text-[11px] font-semibold text-slate-500">Global Net P/(L)</div>
                  <div
                    className={`text-base sm:text-2xl font-extrabold font-mono mt-1 truncate ${
                      globalTotals.net >= 0 ? 'text-emerald-700' : 'text-rose-600'
                    }`}
                  >
                    {formatNPR(globalTotals.net)}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1">Platform margin</div>
                </div>
              </div>

              {/* Filter & Export Bar */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-col sm:flex-row gap-2.5 flex-1">
                  <div className="relative flex-1 max-w-xs">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      value={reportSearch}
                      onChange={(e) => setReportSearch(e.target.value)}
                      placeholder="Search project, contract ID, company..."
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                  <select
                    value={reportFilterCompany}
                    onChange={(e) => setReportFilterCompany(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-800"
                  >
                    <option value="ALL">All Companies ({companies.length})</option>
                    {companies.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  onClick={handleExportConsolidatedCsv}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>Export All Reports CSV</span>
                </button>
              </div>

              {/* Visual Bar Telemetry Across Projects */}
              {filteredReports.length > 0 && (
                <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <h2 className="font-bold text-slate-900">Cross-Project BOQ vs Expense Comparison</h2>
                    <div className="flex items-center gap-3 text-[11px]">
                      <span className="inline-flex items-center gap-1">
                        <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" /> Earned
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <span className="w-2.5 h-2.5 rounded-sm bg-blue-600" /> Expense
                      </span>
                    </div>
                  </div>
                  <div className="space-y-3">
                    {filteredReports.map(({ project, summary }) => (
                      <div key={project.id} className="space-y-1 text-xs">
                        <div className="flex justify-between font-semibold">
                          <span className="truncate pr-2">
                            {project.contractId} — {project.name}
                          </span>
                          <span className="font-mono shrink-0 text-slate-600">
                            {formatNPR(summary.netProfitLoss)}
                          </span>
                        </div>
                        <div className="space-y-1">
                          <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className="h-full bg-emerald-500 rounded-full"
                              style={{
                                width: `${Math.max(2, (summary.earnedBoqValueToDate / maxChartVal) * 100)}%`,
                              }}
                            />
                          </div>
                          <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className="h-full bg-blue-600 rounded-full"
                              style={{
                                width: `${Math.max(2, (summary.totalActualExpense / maxChartVal) * 100)}%`,
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Project Reports List (Mobile Cards + Desktop Table) */}
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
                {filteredReports.length === 0 ? (
                  <div className="p-10 text-center text-xs text-slate-400">
                    No projects found yet. Companies can register and create projects to see consolidated reports here.
                  </div>
                ) : (
                  <>
                    <div className="md:hidden p-3 space-y-3">
                      {filteredReports.map(({ project, company, summary }) => (
                        <div
                          key={project.id}
                          className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3 text-xs"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700">
                                {project.contractId}
                              </span>
                              <h3 className="font-bold text-slate-900 mt-1">{project.name}</h3>
                              <div className="text-[11px] text-slate-500">
                                {company?.name || 'Unknown Company'} · {project.location}
                              </div>
                            </div>
                            <span
                              className={`font-mono font-extrabold shrink-0 ${
                                summary.netProfitLoss >= 0 ? 'text-emerald-700' : 'text-rose-600'
                              }`}
                            >
                              {formatNPR(summary.netProfitLoss)}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-[11px]">
                            <div className="bg-white rounded-xl border border-slate-200 p-2">
                              <div className="text-slate-500">Earned BOQ</div>
                              <div className="font-mono font-bold text-emerald-700">
                                {formatNPR(summary.earnedBoqValueToDate)}
                              </div>
                            </div>
                            <div className="bg-white rounded-xl border border-slate-200 p-2">
                              <div className="text-slate-500">Actual Expense</div>
                              <div className="font-mono font-bold text-blue-700">
                                {formatNPR(summary.totalActualExpense)}
                              </div>
                            </div>
                          </div>

                          <div className="flex gap-2">
                            <button
                              onClick={() => exportHeadOfficePdf(project, summary)}
                              className="flex-1 py-2 rounded-xl bg-slate-900 text-white font-semibold flex items-center justify-center gap-1.5"
                            >
                              <FileText className="w-3.5 h-3.5 text-blue-400" />
                              <span>PDF Report</span>
                            </button>
                            <button
                              onClick={() => exportSectionCsv('daily-comparison', project, summary)}
                              className="flex-1 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 font-semibold flex items-center justify-center gap-1.5"
                            >
                              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                              <span>P&amp;L CSV</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="hidden md:block overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                            <th className="py-3 px-4">Company</th>
                            <th className="py-3 px-4">Contract / Project</th>
                            <th className="py-3 px-4 text-right">Contract BOQ</th>
                            <th className="py-3 px-4 text-right">Earned Value</th>
                            <th className="py-3 px-4 text-right">Site Expense</th>
                            <th className="py-3 px-4 text-right">Net P/(L)</th>
                            <th className="py-3 px-4 text-right">Exports</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs">
                          {filteredReports.map(({ project, company, summary }) => (
                            <tr key={project.id} className="hover:bg-slate-50/80">
                              <td className="py-3 px-4 font-semibold text-slate-800">
                                {company?.name || project.companyId}
                              </td>
                              <td className="py-3 px-4">
                                <div className="font-bold text-slate-900">{project.name}</div>
                                <div className="font-mono text-[11px] text-slate-500">
                                  {project.contractId} · {project.location}
                                </div>
                              </td>
                              <td className="py-3 px-4 text-right font-mono">
                                {formatNPR(summary.totalContractBoqValue)}
                              </td>
                              <td className="py-3 px-4 text-right font-mono font-semibold text-emerald-700">
                                {formatNPR(summary.earnedBoqValueToDate)}
                              </td>
                              <td className="py-3 px-4 text-right font-mono font-semibold text-blue-700">
                                {formatNPR(summary.totalActualExpense)}
                              </td>
                              <td
                                className={`py-3 px-4 text-right font-mono font-bold ${
                                  summary.netProfitLoss >= 0 ? 'text-emerald-700' : 'text-rose-600'
                                }`}
                              >
                                {formatNPR(summary.netProfitLoss)}
                              </td>
                              <td className="py-3 px-4 text-right">
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    onClick={() => exportHeadOfficePdf(project, summary)}
                                    className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-semibold cursor-pointer"
                                  >
                                    PDF
                                  </button>
                                  <button
                                    onClick={() => exportSectionCsv('daily-comparison', project, summary)}
                                    className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold cursor-pointer"
                                  >
                                    CSV
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* ================= TAB 2: HOMEPAGE CMS & SEO ================= */}
          {activeTab === 'cms' && (
            <form onSubmit={handleSaveCms} className="space-y-5">
              {cmsSavedMsg && (
                <div className="px-4 py-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{cmsSavedMsg}</span>
                </div>
              )}

              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <h2 className="text-sm font-bold text-slate-900">Homepage Hero &amp; Announcement Bar</h2>
                    <p className="text-xs text-slate-500">
                      Edits publish immediately to the public landing page (/)
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        resetCms();
                        setCmsSavedMsg('CMS reset to defaults.');
                        setTimeout(() => setCmsSynced(false), 100);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset</span>
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Publish Live</span>
                    </button>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3.5 text-xs">
                  <div className="sm:col-span-2 flex items-center gap-2.5 bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <input
                      type="checkbox"
                      checked={cmsDraft.announcementEnabled}
                      onChange={(e) =>
                        setCmsDraft({ ...cmsDraft, announcementEnabled: e.target.checked })
                      }
                      className="w-4 h-4 rounded text-blue-600"
                    />
                    <span className="font-semibold text-slate-800">Show Top Announcement Strip on Homepage</span>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Announcement Badge</label>
                    <input
                      value={cmsDraft.announcementBadge}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, announcementBadge: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Announcement Message</label>
                    <input
                      value={cmsDraft.announcementText}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, announcementText: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Hero Badge</label>
                    <input
                      value={cmsDraft.heroBadge}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, heroBadge: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Hero Headline</label>
                    <input
                      value={cmsDraft.heroHeadline}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, heroHeadline: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Hero Accent Highlight</label>
                    <input
                      value={cmsDraft.heroHighlight}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, heroHighlight: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Primary CTA Label</label>
                    <input
                      value={cmsDraft.primaryCtaLabel}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, primaryCtaLabel: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-semibold text-slate-700 mb-1">Hero Subheadline</label>
                    <textarea
                      rows={2}
                      value={cmsDraft.heroSubheadline}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, heroSubheadline: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    />
                  </div>
                </div>
              </div>

              {/* SEO Metadata */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 text-xs">
                <h2 className="text-sm font-bold text-slate-900">SEO Prospective Metadata &amp; Schema</h2>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">SEO Meta Title</label>
                  <input
                    value={cmsDraft.seoTitle}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, seoTitle: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">SEO Meta Description</label>
                  <textarea
                    rows={2}
                    value={cmsDraft.seoDescription}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, seoDescription: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Target Keywords</label>
                  <input
                    value={cmsDraft.seoKeywords}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, seoKeywords: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              {/* How It Works Editor */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-slate-900">How It Works Steps ({cmsDraft.steps.length})</h2>
                  <button
                    type="button"
                    onClick={() =>
                      setCmsDraft({
                        ...cmsDraft,
                        steps: [
                          ...cmsDraft.steps,
                          {
                            step: String(cmsDraft.steps.length + 1).padStart(2, '0'),
                            title: 'New Step',
                            desc: 'Describe workflow step',
                            roleTag: 'Team',
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Step
                  </button>
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  {cmsDraft.steps.map((s: CmsStep, idx: number) => (
                    <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <input
                          value={s.step}
                          onChange={(e) => {
                            const next = [...cmsDraft.steps];
                            next[idx] = { ...s, step: e.target.value };
                            setCmsDraft({ ...cmsDraft, steps: next });
                          }}
                          className="w-14 px-2 py-1 rounded border border-slate-200 bg-white font-mono font-bold"
                        />
                        <input
                          value={s.roleTag}
                          onChange={(e) => {
                            const next = [...cmsDraft.steps];
                            next[idx] = { ...s, roleTag: e.target.value };
                            setCmsDraft({ ...cmsDraft, steps: next });
                          }}
                          className="flex-1 px-2 py-1 rounded border border-slate-200 bg-white"
                        />
                      </div>
                      <input
                        value={s.title}
                        onChange={(e) => {
                          const next = [...cmsDraft.steps];
                          next[idx] = { ...s, title: e.target.value };
                          setCmsDraft({ ...cmsDraft, steps: next });
                        }}
                        className="w-full px-2 py-1 rounded border border-slate-200 bg-white font-semibold"
                      />
                      <textarea
                        rows={2}
                        value={s.desc}
                        onChange={(e) => {
                          const next = [...cmsDraft.steps];
                          next[idx] = { ...s, desc: e.target.value };
                          setCmsDraft({ ...cmsDraft, steps: next });
                        }}
                        className="w-full px-2 py-1 rounded border border-slate-200 bg-white"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Features & FAQs Editors */}
              <div className="grid lg:grid-cols-2 gap-5 text-xs">
                <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-slate-900">Homepage Features ({cmsDraft.features.length})</h2>
                    <button
                      type="button"
                      onClick={() =>
                        setCmsDraft({
                          ...cmsDraft,
                          features: [
                            ...cmsDraft.features,
                            {
                              id: `feat-${Date.now()}`,
                              title: 'New Feature',
                              desc: 'Describe capability',
                              badge: 'ERP Module',
                            },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 font-semibold cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add
                    </button>
                  </div>
                  <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                    {cmsDraft.features.map((f: CmsFeature, idx: number) => (
                      <div key={f.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1.5">
                        <div className="flex gap-2">
                          <input
                            value={f.badge}
                            onChange={(e) => {
                              const next = [...cmsDraft.features];
                              next[idx] = { ...f, badge: e.target.value };
                              setCmsDraft({ ...cmsDraft, features: next });
                            }}
                            className="w-28 px-2 py-1 rounded border border-slate-200 bg-white font-semibold"
                          />
                          <input
                            value={f.title}
                            onChange={(e) => {
                              const next = [...cmsDraft.features];
                              next[idx] = { ...f, title: e.target.value };
                              setCmsDraft({ ...cmsDraft, features: next });
                            }}
                            className="flex-1 px-2 py-1 rounded border border-slate-200 bg-white font-bold"
                          />
                        </div>
                        <textarea
                          rows={2}
                          value={f.desc}
                          onChange={(e) => {
                            const next = [...cmsDraft.features];
                            next[idx] = { ...f, desc: e.target.value };
                            setCmsDraft({ ...cmsDraft, features: next });
                          }}
                          className="w-full px-2 py-1 rounded border border-slate-200 bg-white"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-slate-900">SEO FAQ Items ({cmsDraft.faqs.length})</h2>
                    <button
                      type="button"
                      onClick={() =>
                        setCmsDraft({
                          ...cmsDraft,
                          faqs: [...cmsDraft.faqs, { q: 'New Question?', a: 'Detailed answer...' }],
                        })
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 font-semibold cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add FAQ
                    </button>
                  </div>
                  <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                    {cmsDraft.faqs.map((faq: CmsFaq, idx: number) => (
                      <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1.5">
                        <input
                          value={faq.q}
                          onChange={(e) => {
                            const next = [...cmsDraft.faqs];
                            next[idx] = { ...faq, q: e.target.value };
                            setCmsDraft({ ...cmsDraft, faqs: next });
                          }}
                          className="w-full px-2 py-1 rounded border border-slate-200 bg-white font-bold"
                        />
                        <textarea
                          rows={2}
                          value={faq.a}
                          onChange={(e) => {
                            const next = [...cmsDraft.faqs];
                            next[idx] = { ...faq, a: e.target.value };
                            setCmsDraft({ ...cmsDraft, faqs: next });
                          }}
                          className="w-full px-2 py-1 rounded border border-slate-200 bg-white"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </form>
          )}

          {/* ================= TAB 3: DATA MANAGEMENT ================= */}
          {activeTab === 'data' && (
            <div className="space-y-5">
              {dataNotice && (
                <div className="px-4 py-3 rounded-2xl bg-blue-50 border border-blue-200 text-blue-800 text-xs font-semibold">
                  {dataNotice}
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  ['Companies', companies.length],
                  ['Registered Users', users.length],
                  ['Active Projects', allProjects.length],
                  ['BOQ Master Lines', dataStats.boq],
                  ['Work & MB Rows', dataStats.work + dataStats.mb],
                  ['Labor Logs', dataStats.labor],
                  ['Material & Fleet', dataStats.material + dataStats.machine],
                  ['Vault PDF Docs', dataStats.docs],
                ].map(([label, val]) => (
                  <div key={String(label)} className="bg-white rounded-2xl border border-slate-200 p-4">
                    <div className="text-[11px] font-semibold text-slate-500">{label}</div>
                    <div className="text-xl font-extrabold font-mono text-slate-900 mt-1">{val}</div>
                  </div>
                ))}
              </div>

              {/* Backup & Restore Hub */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                <div>
                  <h2 className="text-sm font-bold text-slate-900">Platform Backup &amp; JSON Data Snapshot</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Export or restore all multi-company tenants, users, projects, logs, and CMS configuration as portable JSON.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={handleExportBackup}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Export Full Platform JSON</span>
                  </button>

                  <input
                    ref={fileImportRef}
                    type="file"
                    accept="application/json,.json"
                    className="hidden"
                    onChange={(e) => handleImportBackup(e.target.files?.[0])}
                  />
                  <button
                    onClick={() => fileImportRef.current?.click()}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold cursor-pointer"
                  >
                    <Upload className="w-4 h-4 text-blue-600" />
                    <span>Restore JSON Snapshot</span>
                  </button>
                </div>
              </div>

              {/* Project Dataset Manager */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                <h2 className="text-sm font-bold text-slate-900">Project Datasets ({allProjects.length})</h2>
                {allProjects.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-400">
                    No project datasets exist on the platform yet.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {allProjects.map((p) => {
                      const rowCount =
                        p.boqItems.length +
                        p.dailyWorkLogs.length +
                        p.laborLogs.length +
                        p.materialLogs.length +
                        p.machineFuelLogs.length +
                        p.foodMiscLogs.length;
                      return (
                        <div
                          key={p.id}
                          className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
                        >
                          <div>
                            <span className="font-mono font-bold text-blue-700 mr-2">{p.contractId}</span>
                            <strong className="text-slate-900">{p.name}</strong>
                            <div className="text-[11px] text-slate-500 mt-0.5">
                              {rowCount} total records · {(p.documents || []).length} Vault Docs · Updated{' '}
                              {p.updatedAt.slice(0, 10)}
                            </div>
                          </div>
                          <button
                            onClick={() => deleteProjectByAdmin(p.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete Dataset</span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ================= TAB 4: USER & COMPANY MANAGEMENT ================= */}
          {activeTab === 'users' && (
            <div className="space-y-5">
              {userNotice && (
                <div className="px-4 py-3 rounded-2xl bg-blue-50 border border-blue-200 text-blue-800 text-xs font-semibold">
                  {userNotice}
                </div>
              )}

              {/* Registered Companies List */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-slate-900">
                    Registered Construction Companies ({companies.length})
                  </h2>
                </div>
                {companies.length === 0 ? (
                  <div className="text-xs text-slate-400 py-4">No construction companies registered yet.</div>
                ) : (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                    {companies.map((c) => {
                      const staffCount = users.filter((u) => u.companyId === c.id).length;
                      const projCount = allProjects.filter((p) => p.companyId === c.id).length;
                      return (
                        <div key={c.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="font-bold text-slate-900 truncate">{c.name}</div>
                              <div className="text-[11px] text-slate-500 truncate">{c.address || 'No address'}</div>
                            </div>
                            <button
                              onClick={() => deleteCompanyByAdmin(c.id)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                              title="Remove company & users"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <div className="flex items-center justify-between pt-2 border-t border-slate-200/80">
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard?.writeText(c.joinCode);
                                setCopiedCode(c.id);
                                setTimeout(() => setCopiedCode(''), 1500);
                              }}
                              className="inline-flex items-center gap-1 font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded cursor-pointer"
                            >
                              <KeyRound className="w-3 h-3" />
                              <span>{copiedCode === c.id ? 'Copied!' : c.joinCode}</span>
                            </button>
                            <span className="text-[11px] text-slate-600">
                              {staffCount} users · {projCount} projects
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="grid lg:grid-cols-12 gap-5">
                {/* Create User Form */}
                <form
                  onSubmit={handleCreateUser}
                  className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 space-y-3 text-xs h-fit"
                >
                  <div className="flex items-center gap-2 font-bold text-sm text-slate-900">
                    <UserPlus className="w-4 h-4 text-blue-600" />
                    <span>Add Platform / Company User</span>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Role</label>
                    <select
                      value={newUserRole}
                      onChange={(e) => setNewUserRole(e.target.value as UserRole)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-semibold"
                    >
                      <option value="supervisor">Site Supervisor (Data Entry)</option>
                      <option value="engineer">Site Engineer (Verify)</option>
                      <option value="company">Company Admin (Approve)</option>
                      <option value="admin">Platform Super Admin</option>
                    </select>
                  </div>

                  {newUserRole !== 'admin' && (
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Company</label>
                      <select
                        value={newUserCompanyId || companies[0]?.id || ''}
                        onChange={(e) => setNewUserCompanyId(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                      >
                        {companies.length === 0 ? (
                          <option value="">No company registered</option>
                        ) : (
                          companies.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))
                        )}
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Full Name *</label>
                    <input
                      required
                      value={newUserName}
                      onChange={(e) => setNewUserName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Email *</label>
                    <input
                      type="email"
                      required
                      value={newUserEmail}
                      onChange={(e) => setNewUserEmail(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Phone</label>
                      <input
                        value={newUserPhone}
                        onChange={(e) => setNewUserPhone(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Password *</label>
                      <input
                        type="password"
                        required
                        minLength={4}
                        value={newUserPassword}
                        onChange={(e) => setNewUserPassword(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold cursor-pointer"
                  >
                    Create Account
                  </button>
                </form>

                {/* All Users Directory */}
                <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-sm font-bold text-slate-900">All Users ({filteredUsers.length})</h2>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <input
                        value={userSearch}
                        onChange={(e) => setUserSearch(e.target.value)}
                        placeholder="Search user..."
                        className="px-3 py-1.5 rounded-xl border border-slate-200"
                      />
                      <select
                        value={userRoleFilter}
                        onChange={(e) => setUserRoleFilter(e.target.value as 'ALL' | UserRole)}
                        className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white font-semibold"
                      >
                        <option value="ALL">All Roles</option>
                        <option value="company">Company</option>
                        <option value="engineer">Engineer</option>
                        <option value="supervisor">Supervisor</option>
                        <option value="admin">Admin</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2.5 text-xs">
                    {filteredUsers.map((u) => {
                      const comp = companies.find((c) => c.id === u.companyId);
                      const isSelf = u.id === currentUser.id;
                      const suspended = u.status === 'suspended';
                      return (
                        <div
                          key={u.id}
                          className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-900">{u.name}</span>
                              {suspended && (
                                <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-bold">
                                  Suspended
                                </span>
                              )}
                              {isSelf && (
                                <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[10px] font-bold">
                                  You
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-500 truncate">
                              {u.email} · {comp ? comp.name : 'Platform Root'}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <select
                              disabled={isSelf}
                              value={u.role}
                              onChange={(e) =>
                                updateUserByAdmin(u.id, { role: e.target.value as UserRole })
                              }
                              className="px-2 py-1 rounded-lg border border-slate-200 bg-white font-semibold"
                            >
                              <option value="supervisor">Supervisor</option>
                              <option value="engineer">Engineer</option>
                              <option value="company">Company</option>
                              <option value="admin">Admin</option>
                            </select>

                            {!isSelf && (
                              <>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateUserByAdmin(u.id, {
                                      status: suspended ? 'active' : 'suspended',
                                    })
                                  }
                                  className={`px-2.5 py-1 rounded-lg font-semibold border cursor-pointer ${
                                    suspended
                                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                      : 'bg-amber-50 border-amber-200 text-amber-800'
                                  }`}
                                >
                                  {suspended ? 'Activate' : 'Suspend'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteUserByAdmin(u.id)}
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                                  title="Delete User"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Mobile Bottom Dock for Admin Portal */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200 px-2 pb-[env(safe-area-inset-bottom)] shadow-[0_-6px_24px_rgba(15,23,42,0.08)]">
        <div className="max-w-md mx-auto h-16 grid grid-cols-4 items-center">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center gap-1 py-1 text-[10px] font-bold cursor-pointer ${
                  active ? 'text-blue-600' : 'text-slate-500'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.short}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
