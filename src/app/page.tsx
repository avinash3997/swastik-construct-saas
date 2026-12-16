'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  Calculator,
  CheckCircle2,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  HardHat,
  Layers,
  Lock,
  Package,
  Ruler,
  Send,
  ShieldCheck,
  TrendingUp,
  Truck,
  Users,
} from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { useAuth } from '@/context/AuthContext';

export default function HomePage() {
  const { currentUser, currentCompany } = useAuth();

  const modules = [
    {
      icon: Calculator,
      title: 'Master BOQ & Auto Valuation',
      desc: 'Define contract BOQ items once. Executed quantities, remaining balances, and earned values recalculate in real time.',
    },
    {
      icon: Ruler,
      title: 'Measurement Book (MB)',
      desc: 'Precision L × B × H decimal calculator (2.10, 0.65) for earthwork, soling, PCC, RCC, and pavement layers.',
    },
    {
      icon: Users,
      title: 'Manpower, Material & Fleet',
      desc: 'Track skilled/unskilled labor & OT, cement/aggregate challans, machinery rentals, diesel liters, and camp expenses.',
    },
    {
      icon: FileCheck2,
      title: 'Signed BOQ & Estimate Vault',
      desc: 'Upload, preview, and store signed & stamped Contract BOQ PDFs and municipal estimates per project.',
    },
    {
      icon: ShieldCheck,
      title: '3-Tier Role Governance',
      desc: 'Site Supervisor enters data (reports hidden), Site Engineer verifies quantities, and Company approves.',
    },
    {
      icon: Send,
      title: 'Head Office PDF & CSV',
      desc: 'Export formatted PDF reports with Prepared / Checked / Approved blocks, Excel CSVs, and WhatsApp summaries.',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-slate-900 overflow-x-hidden">
      {/* Proper Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
          <Link href="/" className="min-w-0">
            <BrandLogo subtitle="Multi-Company Construction ERP" />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-xs font-semibold text-slate-600 uppercase tracking-wider">
            <a href="#analytics" className="hover:text-slate-900 transition-colors">
              Live Analytics
            </a>
            <a href="#workflow" className="hover:text-slate-900 transition-colors">
              3-Tier Workflow
            </a>
            <a href="#modules" className="hover:text-slate-900 transition-colors">
              ERP Modules
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {currentUser ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-xs transition-all"
              >
                <span className="sm:hidden">Workspace</span>
                <span className="hidden sm:inline">Open {currentCompany?.name || 'Workspace'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-2.5 sm:px-3.5 py-2 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-slate-800 text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-xs transition-all whitespace-nowrap"
                >
                  <span className="sm:hidden">Register</span>
                  <span className="hidden sm:inline">Register Company</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Native App Style Hero with Live SVG Graphs */}
      <section id="analytics" className="bg-white border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold">
              <Layers className="w-3.5 h-3.5 text-amber-600" />
              <span>Native Multi-Company Construction SaaS</span>
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.1]">
              Precision Site Control,{' '}
              <span className="text-amber-700">Built Like a Native App.</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed">
              Register your construction company, assign Site Supervisors &amp; Engineers, capture exact decimal
              measurements, and verify every expense before Head Office approval.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                href={currentUser ? '/dashboard' : '/register'}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm shadow-sm transition-all"
              >
                <Building2 className="w-4 h-4 text-amber-400" />
                <span>{currentUser ? 'Open Workspace' : 'Register Company'}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              {!currentUser && (
                <Link
                  href="/register?type=staff"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 font-semibold text-sm transition-all"
                >
                  <HardHat className="w-4 h-4 text-amber-700" />
                  <span>Supervisor / Engineer Sign Up</span>
                </Link>
              )}
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-5 text-xs font-medium text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Reports Hidden for Supervisors
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                2.10 Decimal MB Precision
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Desktop &amp; Mobile App Shell
              </span>
            </div>
          </div>

          {/* Native App Window Preview with SVG Graphs */}
          <div className="lg:col-span-6">
            <div className="rounded-3xl border border-stone-200 bg-slate-900 text-white p-5 sm:p-6 shadow-2xl space-y-5">
              {/* Native App Window Top Bar */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-3.5">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <span className="ml-2 text-xs font-semibold text-slate-300">
                    Executive Cost &amp; BOQ Telemetry
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 rounded-full">
                  <TrendingUp className="w-3 h-3" />
                  Real-Time Sync
                </span>
              </div>

              {/* SVG Area Graph: Earned BOQ vs Site Expense */}
              <div className="rounded-2xl bg-slate-800/70 border border-slate-700/80 p-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-200">BOQ Earned Value vs. Actual Site Cost</span>
                  <div className="flex items-center gap-3 text-[11px]">
                    <span className="inline-flex items-center gap-1 text-emerald-400">
                      <span className="w-2 h-2 rounded-full bg-emerald-400" /> Earned BOQ
                    </span>
                    <span className="inline-flex items-center gap-1 text-amber-400">
                      <span className="w-2 h-2 rounded-full bg-amber-400" /> Actual Cost
                    </span>
                  </div>
                </div>

                <svg viewBox="0 0 420 135" className="w-full h-36 overflow-visible">
                  <defs>
                    <linearGradient id="boqGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10B981" stopOpacity="0.35" />
                      <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
                    </linearGradient>
                    <linearGradient id="costGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.3" />
                      <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  {/* Gridlines */}
                  <line x1="0" y1="25" x2="420" y2="25" stroke="#334155" strokeDasharray="3 3" />
                  <line x1="0" y1="65" x2="420" y2="65" stroke="#334155" strokeDasharray="3 3" />
                  <line x1="0" y1="105" x2="420" y2="105" stroke="#334155" strokeDasharray="3 3" />

                  {/* Earned BOQ Area & Line */}
                  <path
                    d="M 10 105 C 70 95, 110 72, 165 60 C 220 48, 275 35, 330 22 L 410 14 L 410 115 L 10 115 Z"
                    fill="url(#boqGrad)"
                  />
                  <path
                    d="M 10 105 C 70 95, 110 72, 165 60 C 220 48, 275 35, 330 22 L 410 14"
                    fill="none"
                    stroke="#10B981"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />

                  {/* Actual Cost Area & Line */}
                  <path
                    d="M 10 108 C 70 100, 110 86, 165 78 C 220 70, 275 58, 330 48 L 410 38 L 410 115 L 10 115 Z"
                    fill="url(#costGrad)"
                  />
                  <path
                    d="M 10 108 C 70 100, 110 86, 165 78 C 220 70, 275 58, 330 48 L 410 38"
                    fill="none"
                    stroke="#F59E0B"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />

                  {/* Data Nodes */}
                  {[
                    [10, 105],
                    [165, 60],
                    [330, 22],
                    [410, 14],
                  ].map(([cx, cy], i) => (
                    <circle key={i} cx={cx} cy={cy} r="3.5" fill="#10B981" stroke="#0F172A" strokeWidth="1.5" />
                  ))}
                  {['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4', 'Wk 5'].map((wk, idx) => (
                    <text
                      key={wk}
                      x={12 + idx * 96}
                      y="130"
                      fill="#94A3B8"
                      fontSize="10"
                      fontFamily="monospace"
                    >
                      {wk}
                    </text>
                  ))}
                </svg>
              </div>

              {/* Bottom Split: Donut Cost Graph + Approval Pipeline */}
              <div className="grid sm:grid-cols-2 gap-3.5">
                <div className="rounded-2xl bg-slate-800/70 border border-slate-700/80 p-4 flex items-center gap-3.5">
                  <svg viewBox="0 0 64 64" className="w-16 h-16 shrink-0 -rotate-90">
                    <circle cx="32" cy="32" r="24" fill="none" stroke="#1E293B" strokeWidth="8" />
                    <circle
                      cx="32"
                      cy="32"
                      r="24"
                      fill="none"
                      stroke="#8B5CF6"
                      strokeWidth="8"
                      strokeDasharray="78 151"
                    />
                    <circle
                      cx="32"
                      cy="32"
                      r="24"
                      fill="none"
                      stroke="#F59E0B"
                      strokeWidth="8"
                      strokeDasharray="36 151"
                      strokeDashoffset="-78"
                    />
                    <circle
                      cx="32"
                      cy="32"
                      r="24"
                      fill="none"
                      stroke="#10B981"
                      strokeWidth="8"
                      strokeDasharray="37 151"
                      strokeDashoffset="-114"
                    />
                  </svg>
                  <div className="text-[11px] space-y-1">
                    <div className="font-bold text-slate-200">Cost Mix</div>
                    <div className="text-violet-300">● Materials 52%</div>
                    <div className="text-amber-300">● Fleet &amp; Fuel 24%</div>
                    <div className="text-emerald-300">● Labor &amp; Camp 24%</div>
                  </div>
                </div>

                <div className="rounded-2xl bg-slate-800/70 border border-slate-700/80 p-4 flex flex-col justify-center space-y-2">
                  <div className="text-[11px] font-bold text-slate-200">Verification Pipeline</div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-semibold">Entry</span>
                    <span className="text-slate-500">→</span>
                    <span className="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 font-semibold">Verify</span>
                    <span className="text-slate-500">→</span>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-semibold">
                      Approve
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400">
                    Approved logs lock automatically against tampering.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Tier Role Governance */}
      <section id="workflow" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 w-full">
        <div className="max-w-2xl mb-8">
          <span className="text-xs font-bold uppercase tracking-widest text-amber-700">
            Role-Based Access Control
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            Clear Separation of Duties
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="rounded-2xl bg-white border border-stone-200 p-6 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center">
              <HardHat className="w-5 h-5" />
            </div>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">1. Site Supervisor</h3>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800">
                Data Entry
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Enters daily Measurement Book (L×B×H), work progress, labor, materials, and machinery logs. Financial P&amp;L
              reports stay hidden.
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-stone-200 p-6 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-200 text-sky-700 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">2. Site Engineer</h3>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-sky-50 text-sky-700">
                Verify
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Audits site measurements, BOQ quantities, and challans—clicking Verify or flagging items for supervisor
              revision.
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-stone-200 p-6 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">3. Company Head Office</h3>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                Approve
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Assigns staff to projects, approves verified logs (locking records), and exports signed-ready PDF &amp; CSV
              reports.
            </p>
          </div>
        </div>
      </section>

      {/* Modules Grid */}
      <section id="modules" className="bg-white border-y border-stone-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-700">
              Complete Construction Suite
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
              Everything Your Sites Need
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {modules.map((m) => {
              const Icon = m.icon;
              return (
                <div
                  key={m.title}
                  className="rounded-2xl border border-stone-200 bg-[#FAF9F6] p-6 hover:bg-white hover:shadow-sm transition-all"
                >
                  <div className="w-11 h-11 rounded-xl bg-white border border-stone-200 text-slate-800 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5 text-amber-700" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{m.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">{m.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Proper Native Footer */}
      <footer className="mt-auto bg-slate-900 text-slate-300 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-8 text-xs">
          <div className="space-y-3 sm:col-span-2">
            <BrandLogo size="sm" dark subtitle="Multi-Company Construction ERP" />
            <p className="text-slate-400 max-w-md leading-relaxed">
              Built for construction companies, site engineers, and field supervisors to manage BOQ progress, exact
              measurement books, and verified site costs in real time.
            </p>
          </div>
          <div className="space-y-2">
            <div className="font-bold text-white uppercase tracking-wider text-[11px]">Platform</div>
            <div className="flex flex-col gap-1.5">
              <Link href="/register" className="hover:text-amber-400">
                Register Company
              </Link>
              <Link href="/register?type=staff" className="hover:text-amber-400">
                Register Supervisor / Engineer
              </Link>
              <Link href="/login" className="hover:text-amber-400">
                Sign In
              </Link>
            </div>
          </div>
          <div className="space-y-2">
            <div className="font-bold text-white uppercase tracking-wider text-[11px]">Capabilities</div>
            <div className="flex flex-col gap-1.5 text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-amber-400" /> Head Office PDF Reports
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" /> Excel CSV Exports
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5 text-sky-400" /> Signed BOQ &amp; Estimate Vault
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-orange-400" /> Fleet &amp; Fuel Tracking
              </span>
            </div>
          </div>
        </div>
        <div className="border-t border-slate-800 py-4 text-center text-[11px] text-slate-500">
          © 2026 Swastik Construct ERP. Multi-Tenant Construction SaaS.
        </div>
      </footer>
    </div>
  );
}
