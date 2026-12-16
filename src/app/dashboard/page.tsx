'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  BarChart3,
  Building2,
  Calculator,
  CheckCircle2,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  FolderPlus,
  HardHat,
  LayoutDashboard,
  LogOut,
  MapPin,
  Package,
  Plus,
  Ruler,
  Send,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  Truck,
  UserCheck,
  Users,
  Utensils,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useProjects } from '@/context/ProjectContext';
import { formatNPR } from '@/lib/calculations';
import { exportHeadOfficePdf, exportSectionCsv } from '@/lib/exports';
import { OverviewCharts } from '@/components/OverviewCharts';
import { NewProjectModal, ShareHeadOfficeModal } from '@/components/Modals';
import {
  BoqMasterTable,
  DailyWorkTable,
  FoodMiscTable,
  LaborLogTable,
  MachineFuelTable,
  MaterialLogTable,
  MeasurementBookTable,
} from '@/components/EditableLogs';
import { ProjectDocuments } from '@/components/ProjectDocuments';
import { TeamAssignmentPanel } from '@/components/TeamAssignmentPanel';
import { BrandLogo } from '@/components/BrandLogo';

type TabId =
  | 'overview'
  | 'boq'
  | 'mb'
  | 'work'
  | 'labor'
  | 'material'
  | 'machine'
  | 'food'
  | 'docs'
  | 'team'
  | 'reports';

interface TabDef {
  id: TabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  group: 'ops' | 'gov';
  hideForSupervisor?: boolean;
  companyOnly?: boolean;
}

const ALL_TABS: TabDef[] = [
  { id: 'overview', label: 'Overview & P&L', icon: LayoutDashboard, group: 'ops', hideForSupervisor: true },
  { id: 'work', label: 'Work Progress (L×B×H)', icon: HardHat, group: 'ops' },
  { id: 'boq', label: 'BOQ Master', icon: Calculator, group: 'ops' },
  { id: 'labor', label: 'Labor & OT', icon: Users, group: 'ops' },
  { id: 'material', label: 'Materials', icon: Package, group: 'ops' },
  { id: 'machine', label: 'Machine & Fuel', icon: Truck, group: 'ops' },
  { id: 'food', label: 'Food & Misc', icon: Utensils, group: 'ops' },
  { id: 'docs', label: 'Contract & Estimate Docs', icon: FileCheck2, group: 'gov' },
  { id: 'team', label: 'Team & Assignments', icon: UserCheck, group: 'gov', companyOnly: true },
  { id: 'reports', label: 'Head Office Reports', icon: BarChart3, group: 'gov', hideForSupervisor: true },
];

function DashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { hydrated, currentUser, currentCompany, logout } = useAuth();
  const {
    projects,
    activeProject,
    activeSummary,
    setActiveProjectId,
    createProject,
    updateProjectMeta,
  } = useProjects();

  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [shareOpen, setShareOpen] = useState(false);
  const [newProjOpen, setNewProjOpen] = useState(false);
  const [quickSheetOpen, setQuickSheetOpen] = useState(false);

  useEffect(() => {
    if (hydrated && !currentUser) {
      router.replace('/login');
    }
  }, [hydrated, currentUser, router]);

  const visibleTabs = useMemo(() => {
    if (!currentUser) return [];
    return ALL_TABS.filter((t) => {
      if (t.companyOnly && currentUser.role !== 'company') return false;
      if (t.hideForSupervisor && currentUser.role === 'supervisor') return false;
      return true;
    });
  }, [currentUser]);

  // Ensure supervisor never lands on hidden financial report tabs
  useEffect(() => {
    if (!currentUser) return;
    const requested = searchParams.get('tab') as TabId | null;
    if (requested && visibleTabs.some((t) => t.id === requested)) {
      setActiveTab(requested);
    } else if (currentUser.role === 'supervisor' && (activeTab === 'overview' || activeTab === 'reports')) {
      setActiveTab('work');
    }
  }, [currentUser, searchParams, visibleTabs, activeTab]);

  // Supervisor operational counts (no financial P&L exposed)
  const supervisorStats = useMemo(() => {
    if (!activeProject) return { total: 0, pending: 0, verified: 0, approved: 0 };
    const allLogs = [
      ...activeProject.mbEntries,
      ...activeProject.dailyWorkLogs,
      ...activeProject.laborLogs,
      ...activeProject.materialLogs,
      ...activeProject.machineFuelLogs,
      ...activeProject.foodMiscLogs,
    ];
    return {
      total: allLogs.length,
      pending: allLogs.filter((l) => !l.status || l.status === 'Pending Verification').length,
      verified: allLogs.filter((l) => l.status === 'Verified').length,
      approved: allLogs.filter((l) => l.status === 'Approved').length,
    };
  }, [activeProject]);

  if (!hydrated || !currentUser || !currentCompany) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF9F6] text-sm text-slate-500">
        Verifying workspace session...
      </div>
    );
  }

  const isSupervisor = currentUser.role === 'supervisor';
  const roleLabel =
    currentUser.role === 'company'
      ? 'Company Admin (Approve)'
      : currentUser.role === 'engineer'
      ? 'Site Engineer (Verify)'
      : 'Site Supervisor (Data Entry)';

  const roleBadgeClass =
    currentUser.role === 'company'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
      : currentUser.role === 'engineer'
      ? 'bg-sky-50 text-sky-700 border-sky-200'
      : 'bg-amber-50 text-amber-800 border-amber-200';

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const opsTabs = visibleTabs.filter((t) => t.group === 'ops');
  const govTabs = visibleTabs.filter((t) => t.group === 'gov');

  return (
    <div className="min-h-screen flex bg-[#FAF9F6] text-slate-900 overflow-x-hidden">
      {/* Desktop Native Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-slate-900 text-slate-200 border-r border-slate-800 z-30">
        <div className="h-16 px-4 flex items-center border-b border-slate-800">
          <Link href="/">
            <BrandLogo size="sm" dark subtitle={currentCompany.name} />
          </Link>
        </div>

        {/* Sidebar Project Selector */}
        <div className="p-4 border-b border-slate-800 space-y-2.5">
          <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Active Project
          </div>
          {projects.length > 0 && activeProject ? (
            <select
              value={activeProject.id}
              onChange={(e) => setActiveProjectId(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-white focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          ) : (
            <div className="text-xs text-slate-500 italic">No active projects</div>
          )}

          {currentUser.role === 'company' && (
            <button
              onClick={() => setNewProjOpen(true)}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold cursor-pointer transition-colors"
            >
              <FolderPlus className="w-3.5 h-3.5" />
              <span>New Project</span>
            </button>
          )}
        </div>

        {/* Sidebar Navigation Links */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-5">
          <div className="space-y-1">
            <div className="px-3 text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1.5">
              Site Operations
            </div>
            {opsTabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-amber-500 text-slate-950 shadow-xs'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {govTabs.length > 0 && (
            <div className="space-y-1">
              <div className="px-3 text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1.5">
                Governance &amp; Vault
              </div>
              {govTabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      active
                        ? 'bg-amber-500 text-slate-950 shadow-xs'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </nav>

        {/* Sidebar Footer User Card */}
        <div className="p-3 border-t border-slate-800 bg-slate-950/40">
          <div className="flex items-center justify-between gap-2 px-2 py-1.5">
            <div className="min-w-0">
              <div className="text-xs font-bold text-white truncate">{currentUser.name}</div>
              <div className="text-[10px] text-amber-400 truncate">{roleLabel}</div>
            </div>
            <button
              onClick={handleLogout}
              className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0 w-full">
        {/* Top Native App Header */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-stone-200 h-16 px-3 sm:px-6 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="lg:hidden min-w-0">
              <Link href="/" className="block min-w-0">
                <BrandLogo size="sm" subtitle={currentCompany.name} />
              </Link>
            </div>
            <div className="hidden lg:block min-w-0">
              <h2 className="text-sm font-bold text-slate-900 truncate">
                {visibleTabs.find((t) => t.id === activeTab)?.label || 'Workspace'}
              </h2>
              <p className="text-[11px] text-slate-500 truncate">
                {activeProject ? `${activeProject.name} (${activeProject.contractId})` : currentCompany.name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Mobile Project Switcher + New Project */}
            {projects.length > 0 && activeProject && (
              <select
                value={activeProject.id}
                onChange={(e) => setActiveProjectId(e.target.value)}
                className="lg:hidden max-w-[105px] truncate bg-stone-100 border border-stone-200 rounded-xl px-2 py-1.5 text-[11px] font-semibold text-slate-900"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.contractId}
                  </option>
                ))}
              </select>
            )}

            {currentUser.role === 'company' && (
              <button
                onClick={() => setNewProjOpen(true)}
                className="lg:hidden p-2 rounded-xl bg-amber-600 text-white cursor-pointer"
                title="New Project"
              >
                <FolderPlus className="w-4 h-4" />
              </button>
            )}

            <span className={`hidden sm:inline-flex px-2.5 py-1 rounded-full border text-[11px] font-semibold ${roleBadgeClass}`}>
              {roleLabel}
            </span>

            {!isSupervisor && activeProject && activeSummary && (
              <>
                <button
                  onClick={() => exportHeadOfficePdf(activeProject, activeSummary)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden sm:inline">Export PDF</span>
                </button>
                <button
                  onClick={() => setShareOpen(true)}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-slate-800 text-xs font-semibold cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Share</span>
                </button>
              </>
            )}

            <button
              onClick={handleLogout}
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:text-rose-700 hover:bg-rose-50 cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Main Workspace Body */}
        <main className="flex-1 max-w-[1320px] mx-auto px-4 sm:px-6 py-6 w-full space-y-6 pb-28 lg:pb-8">
          {!activeProject || !activeSummary ? (
            <div className="space-y-6">
              <div className="bg-white rounded-3xl border border-stone-200 p-10 text-center max-w-2xl mx-auto shadow-xs space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center mx-auto">
                  {currentUser.role === 'company' ? (
                    <FolderPlus className="w-6 h-6" />
                  ) : (
                    <ShieldCheck className="w-6 h-6" />
                  )}
                </div>
                <h1 className="text-xl font-bold text-slate-900">
                  {currentUser.role === 'company'
                    ? `Welcome, ${currentCompany.name}`
                    : 'No Projects Assigned Yet'}
                </h1>
                <p className="text-sm text-slate-600">
                  {currentUser.role === 'company'
                    ? 'Your company workspace is ready. Create your first construction project, add your BOQ items, and assign Site Supervisors & Site Engineers.'
                    : `You are registered under ${currentCompany.name} as ${roleLabel}. Ask your Company Admin to assign you to a project.`}
                </p>
                {currentUser.role === 'company' && (
                  <button
                    onClick={() => setNewProjOpen(true)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    <FolderPlus className="w-4 h-4 text-amber-400" />
                    <span>Create First Project</span>
                  </button>
                )}
              </div>

              {currentUser.role === 'company' && <TeamAssignmentPanel />}
            </div>
          ) : (
            <>
              {/* Project Meta Strip */}
              <div className="bg-white rounded-2xl border border-stone-200 px-5 py-4 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-stone-100 text-slate-700 font-mono text-xs font-semibold">
                      {activeProject.contractId}
                    </span>
                    <h1 className="text-base sm:text-lg font-bold text-slate-900">{activeProject.name}</h1>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">
                      {activeProject.status}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {activeProject.location}
                    </span>
                    <span>Client: {activeProject.client}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 text-xs">
                  <div className="flex items-center gap-2 bg-stone-50 border border-stone-200 rounded-xl px-3 py-1.5">
                    <UserCheck className="w-3.5 h-3.5 text-amber-600" />
                    <span className="text-slate-500">Supervisor:</span>
                    <input
                      disabled={isSupervisor}
                      value={activeProject.supervisorName}
                      onChange={(e) => updateProjectMeta({ supervisorName: e.target.value })}
                      className="font-semibold text-slate-900 bg-transparent w-24 focus:outline-none"
                    />
                  </div>
                  <div className="flex items-center gap-2 bg-stone-50 border border-stone-200 rounded-xl px-3 py-1.5">
                    <span className="text-slate-500">Engineer:</span>
                    <input
                      disabled={isSupervisor}
                      value={activeProject.subEngineerName}
                      onChange={(e) => updateProjectMeta({ subEngineerName: e.target.value })}
                      className="font-semibold text-slate-900 bg-transparent w-24 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Role-Aware KPI Cards: Financial Reports HIDDEN for Site Supervisor */}
              {isSupervisor ? (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                  <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-xs">
                    <div className="text-xs font-medium text-slate-500">Total Logged Entries</div>
                    <div className="text-2xl font-extrabold text-slate-900 tabular-nums mt-1">
                      {supervisorStats.total}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-1">Across all site books</div>
                  </div>
                  <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-xs">
                    <div className="text-xs font-medium text-amber-700">Pending Verification</div>
                    <div className="text-2xl font-extrabold text-amber-600 tabular-nums mt-1">
                      {supervisorStats.pending}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-1">Awaiting Site Engineer</div>
                  </div>
                  <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-xs">
                    <div className="text-xs font-medium text-sky-700">Verified by Engineer</div>
                    <div className="text-2xl font-extrabold text-sky-600 tabular-nums mt-1">
                      {supervisorStats.verified}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-1">Awaiting Company Approval</div>
                  </div>
                  <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-xs">
                    <div className="text-xs font-medium text-emerald-700">Approved &amp; Locked</div>
                    <div className="text-2xl font-extrabold text-emerald-700 tabular-nums mt-1">
                      {supervisorStats.approved}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-1">Finalized by Head Office</div>
                  </div>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs">
                    <div className="text-xs font-medium text-slate-500">Total Contract BOQ Value</div>
                    <div className="text-2xl font-extrabold text-slate-900 tabular-nums mt-1.5">
                      {formatNPR(activeSummary.totalContractBoqValue)}
                    </div>
                    <div className="text-xs text-slate-500 mt-2">
                      {activeProject.boqItems.length} BOQ Line Items
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-slate-500">Earned BOQ Value to Date</span>
                      <span className="text-xs font-bold text-emerald-700 tabular-nums">
                        {activeSummary.physicalProgressPct.toFixed(1)}%
                      </span>
                    </div>
                    <div className="text-2xl font-extrabold text-slate-900 tabular-nums mt-1.5">
                      {formatNPR(activeSummary.earnedBoqValueToDate)}
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-stone-100 mt-3 overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full transition-all"
                        style={{ width: `${Math.min(100, activeSummary.physicalProgressPct)}%` }}
                      />
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs">
                    <div className="text-xs font-medium text-slate-500">Total Actual Site Expense</div>
                    <div className="text-2xl font-extrabold text-amber-700 tabular-nums mt-1.5">
                      {formatNPR(activeSummary.totalActualExpense)}
                    </div>
                    <div className="text-xs text-slate-500 mt-2">
                      Labor + Material + Equip + Fuel + Camp
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-slate-500">Net Project Profit / (Loss)</span>
                      {activeSummary.netProfitLoss >= 0 ? (
                        <TrendingUp className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <TrendingDown className="w-4 h-4 text-rose-600" />
                      )}
                    </div>
                    <div
                      className={`text-2xl font-extrabold tabular-nums mt-1.5 ${
                        activeSummary.netProfitLoss >= 0 ? 'text-emerald-700' : 'text-rose-600'
                      }`}
                    >
                      {formatNPR(activeSummary.netProfitLoss)}
                    </div>
                    <div className="mt-2 flex items-center gap-1.5 text-xs">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-semibold ${
                          activeSummary.overallMarginPct >= activeProject.targetMarginPct
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        Margin: {activeSummary.overallMarginPct.toFixed(1)}%
                      </span>
                      <span className="text-slate-400">Target ≥ {activeProject.targetMarginPct}%</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Mobile Horizontal Scroll Chips for Extra Tabs */}
              <div className="flex lg:hidden items-center gap-1.5 overflow-x-auto pb-1">
                {visibleTabs.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-slate-900 text-white'
                          : 'bg-white text-slate-600 border border-stone-200'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Tab Views */}
              {activeTab === 'overview' && !isSupervisor && (
                <div className="space-y-6">
                  <OverviewCharts summary={activeSummary} />

                  <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
                    <div className="px-5 py-4 border-b border-stone-200 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">
                          Daily BOQ Earned Value vs. Site Expenditure
                        </h3>
                        <p className="text-xs text-slate-500">
                          Auto-aggregated across supervisor logs, engineer verifications, and company approvals.
                        </p>
                      </div>
                      <button
                        onClick={() => exportSectionCsv('daily-comparison', activeProject, activeSummary)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-slate-700 text-xs font-semibold cursor-pointer"
                      >
                        <FileSpreadsheet className="w-3.5 h-3.5" />
                        <span>Export Daily P&amp;L CSV</span>
                      </button>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-stone-50 border-b border-stone-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                            <th className="py-2.5 px-3">Date</th>
                            <th className="py-2.5 px-3 text-right">Earned BOQ</th>
                            <th className="py-2.5 px-3 text-right">Labor</th>
                            <th className="py-2.5 px-3 text-right">Material</th>
                            <th className="py-2.5 px-3 text-right">Machine</th>
                            <th className="py-2.5 px-3 text-right">Fuel</th>
                            <th className="py-2.5 px-3 text-right">Food/Misc</th>
                            <th className="py-2.5 px-3 text-right">Total Expense</th>
                            <th className="py-2.5 px-3 text-right">Day P/(L)</th>
                            <th className="py-2.5 px-3 text-right">Cumulative P/(L)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100 text-xs tabular-nums">
                          {activeSummary.dailyComparison.length === 0 ? (
                            <tr>
                              <td colSpan={10} className="py-8 text-center text-slate-400">
                                No daily entries yet.
                              </td>
                            </tr>
                          ) : (
                            activeSummary.dailyComparison.map((d) => (
                              <tr key={d.date} className="hover:bg-stone-50/80">
                                <td className="py-2.5 px-3 font-mono font-semibold text-slate-800">{d.date}</td>
                                <td className="py-2.5 px-3 text-right font-semibold text-emerald-700">
                                  {formatNPR(d.earnedBoqValue)}
                                </td>
                                <td className="py-2.5 px-3 text-right text-slate-600">{formatNPR(d.laborCost)}</td>
                                <td className="py-2.5 px-3 text-right text-slate-600">{formatNPR(d.materialCost)}</td>
                                <td className="py-2.5 px-3 text-right text-slate-600">{formatNPR(d.machineCost)}</td>
                                <td className="py-2.5 px-3 text-right text-slate-600">{formatNPR(d.fuelCost)}</td>
                                <td className="py-2.5 px-3 text-right text-slate-600">
                                  {formatNPR(d.foodingCost + d.miscCost)}
                                </td>
                                <td className="py-2.5 px-3 text-right font-semibold text-amber-700">
                                  {formatNPR(d.totalExpense)}
                                </td>
                                <td
                                  className={`py-2.5 px-3 text-right font-bold ${
                                    d.dailyProfitLoss >= 0 ? 'text-emerald-700' : 'text-rose-600'
                                  }`}
                                >
                                  {formatNPR(d.dailyProfitLoss)}
                                </td>
                                <td
                                  className={`py-2.5 px-3 text-right font-bold ${
                                    d.cumulativeProfitLoss >= 0 ? 'text-slate-900' : 'text-rose-600'
                                  }`}
                                >
                                  {formatNPR(d.cumulativeProfitLoss)}
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'boq' && <BoqMasterTable />}
              {activeTab === 'mb' && <MeasurementBookTable />}
              {activeTab === 'work' && <DailyWorkTable />}
              {activeTab === 'labor' && <LaborLogTable />}
              {activeTab === 'material' && <MaterialLogTable />}
              {activeTab === 'machine' && <MachineFuelTable />}
              {activeTab === 'food' && <FoodMiscTable />}
              {activeTab === 'docs' && <ProjectDocuments />}
              {activeTab === 'team' && currentUser.role === 'company' && <TeamAssignmentPanel />}

              {activeTab === 'reports' && !isSupervisor && (
                <div className="space-y-6">
                  <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-base font-bold text-slate-900">Head Office Dispatch &amp; Report Center</h2>
                      <p className="text-xs text-slate-500 mt-1">
                        Export signed-ready PDFs, raw Excel CSVs, or share formatted daily summaries.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2.5">
                      <button
                        onClick={() => exportHeadOfficePdf(activeProject, activeSummary)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer"
                      >
                        <FileText className="w-4 h-4" />
                        <span>Download Head Office PDF</span>
                      </button>
                      <button
                        onClick={() => setShareOpen(true)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                      >
                        <Send className="w-4 h-4" />
                        <span>Share Summary</span>
                      </button>
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs">
                    <h3 className="text-sm font-bold text-slate-900 mb-3">Export Individual Log Sheets (CSV)</h3>
                    <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-3">
                      {(
                        [
                          ['daily-comparison', 'Daily BOQ vs Expense'],
                          ['boq-master', 'Master BOQ & Progress'],
                          ['mb', 'Measurement Book (MB)'],
                          ['daily-work', 'Daily Work Log'],
                          ['labor', 'Labor & OT Log'],
                          ['material', 'Material & Challan Log'],
                          ['machine-fuel', 'Machinery & Fuel Log'],
                          ['food-misc', 'Fooding & Misc Log'],
                        ] as const
                      ).map(([key, label]) => (
                        <button
                          key={key}
                          onClick={() => exportSectionCsv(key, activeProject, activeSummary)}
                          className="flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50 hover:bg-stone-100 text-xs font-semibold text-slate-800 cursor-pointer"
                        >
                          <span>{label}</span>
                          <FileSpreadsheet className="w-4 h-4 text-emerald-600 shrink-0" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </main>

        {/* Proper Dashboard Footer */}
        <footer className="hidden lg:flex items-center justify-between px-6 py-3.5 border-t border-stone-200 bg-white text-[11px] text-slate-500">
          <span>
            {currentCompany.name} · {roleLabel}
          </span>
          <span>Swastik Construct ERP · Multi-Tenant Site Control</span>
        </footer>
      </div>

      {/* Catchy Premium Mobile Bottom Navigation with Elevated Center Focus Button */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-slate-900/95 backdrop-blur border-t border-slate-800 px-1 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(15,23,42,0.2)]">
        <div className="max-w-md mx-auto h-16 grid grid-cols-5 items-center">
          <button
            onClick={() => setActiveTab(isSupervisor ? 'work' : 'overview')}
            className={`flex flex-col items-center justify-center gap-1 py-1 text-[10px] font-semibold cursor-pointer transition-colors ${
              activeTab === (isSupervisor ? 'work' : 'overview') ? 'text-amber-400' : 'text-slate-400'
            }`}
          >
            {isSupervisor ? <HardHat className="w-5 h-5" /> : <LayoutDashboard className="w-5 h-5" />}
            <span>{isSupervisor ? 'Work' : 'Home'}</span>
          </button>

          <button
            onClick={() => setActiveTab('material')}
            className={`flex flex-col items-center justify-center gap-1 py-1 text-[10px] font-semibold cursor-pointer transition-colors ${
              activeTab === 'material' ? 'text-amber-400' : 'text-slate-400'
            }`}
          >
            <Package className="w-5 h-5" />
            <span>Materials</span>
          </button>

          {/* Elevated Center Focus Main Button */}
          <div className="flex flex-col items-center justify-center relative">
            <button
              onClick={() => setQuickSheetOpen(true)}
              className="-mt-8 w-14 h-14 rounded-full bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/30 ring-4 ring-[#FAF9F6] flex items-center justify-center transition-transform active:scale-95 cursor-pointer"
              aria-label="Quick Site Entry"
            >
              <Plus className="w-7 h-7 stroke-[2.5]" />
            </button>
            <span className="text-[10px] font-bold text-amber-400 mt-0.5">Entry</span>
          </div>

          <button
            onClick={() => setActiveTab('docs')}
            className={`flex flex-col items-center justify-center gap-1 py-1 text-[10px] font-semibold cursor-pointer transition-colors ${
              activeTab === 'docs' ? 'text-amber-400' : 'text-slate-400'
            }`}
          >
            <FileCheck2 className="w-5 h-5" />
            <span>Docs</span>
          </button>

          <button
            onClick={() =>
              setActiveTab(
                currentUser.role === 'company' ? 'team' : isSupervisor ? 'labor' : 'reports'
              )
            }
            className={`flex flex-col items-center justify-center gap-1 py-1 text-[10px] font-semibold cursor-pointer transition-colors ${
              activeTab === 'team' || activeTab === 'reports' || (isSupervisor && activeTab === 'labor')
                ? 'text-amber-400'
                : 'text-slate-400'
            }`}
          >
            {currentUser.role === 'company' ? (
              <>
                <UserCheck className="w-5 h-5" />
                <span>Team</span>
              </>
            ) : isSupervisor ? (
              <>
                <Users className="w-5 h-5" />
                <span>Labor</span>
              </>
            ) : (
              <>
                <BarChart3 className="w-5 h-5" />
                <span>Reports</span>
              </>
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Center Button Quick-Jump Action Sheet */}
      {quickSheetOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end"
          onClick={() => setQuickSheetOpen(false)}
        >
          <div
            className="w-full bg-white rounded-t-3xl p-5 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Quick Site Entry</h3>
              <button
                onClick={() => setQuickSheetOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-stone-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2.5 text-xs font-semibold">
              {(
                [
                  ['work', 'Work (L×B×H)', HardHat],
                  ['labor', 'Labor & OT', Users],
                  ['material', 'Materials', Package],
                  ['machine', 'Machine', Truck],
                  ['food', 'Food/Misc', Utensils],
                  ['docs', 'Docs Vault', FileCheck2],
                ] as const
              ).map(([id, label, Icon]) => (
                <button
                  key={id}
                  onClick={() => {
                    setActiveTab(id);
                    setQuickSheetOpen(false);
                  }}
                  className="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-stone-50 border border-stone-200 hover:bg-amber-50 hover:border-amber-300 text-slate-800"
                >
                  <Icon className="w-5 h-5 text-amber-600" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {!isSupervisor && activeProject && activeSummary && (
        <ShareHeadOfficeModal
          open={shareOpen}
          onClose={() => setShareOpen(false)}
          project={activeProject}
          summary={activeSummary}
        />
      )}

      <NewProjectModal
        open={newProjOpen}
        onClose={() => setNewProjOpen(false)}
        onCreate={createProject}
      />
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#FAF9F6] text-sm text-slate-500">
          Loading Workspace...
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
