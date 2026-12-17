'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  Building2,
  Calculator,
  CheckCircle2,
  ChevronDown,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  HardHat,
  Layers,
  Lock,
  Menu,
  Package,
  Ruler,
  Send,
  ShieldCheck,
  Smartphone,
  Sparkles,
  TrendingUp,
  Truck,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { useAuth } from '@/context/AuthContext';
import { useCms } from '@/context/CmsContext';

const FEATURE_ICONS = [Ruler, Lock, FileCheck2, Package, ShieldCheck, Send];

export default function HomePage() {
  const { currentUser, currentCompany } = useAuth();
  const { cms } = useCms();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Swastik Construct ERP',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web, iOS, Android PWA',
    description: cms.seoDescription,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900 overflow-x-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Live CMS Announcement Bar */}
      {cms.announcementEnabled && (
        <div className="bg-blue-700 text-white text-[11px] sm:text-xs py-2 px-3 sm:px-6">
          <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 text-center">
            <span className="px-2 py-0.5 rounded-full bg-white/15 border border-white/25 font-bold text-[10px] uppercase tracking-wider shrink-0">
              {cms.announcementBadge}
            </span>
            <span className="font-medium truncate">{cms.announcementText}</span>
          </div>
        </div>
      )}

      {/* Clean Crisp Solid Header (No muddy blur or ambiguous icons) */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2">
          <Link href="/" className="min-w-0">
            <BrandLogo size="sm" subtitle="Construction ERP & Cost Control" />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-7 text-xs font-semibold text-slate-600">
            <a href="#infographics" className="hover:text-blue-700 transition-colors">
              Live Telemetry
            </a>
            <a href="#how-it-works" className="hover:text-blue-700 transition-colors">
              How It Works
            </a>
            <a href="#features" className="hover:text-blue-700 transition-colors">
              Features
            </a>
            <a href="#seo-guide" className="hover:text-blue-700 transition-colors">
              Use Cases
            </a>
            <a href="#faq" className="hover:text-blue-700 transition-colors">
              FAQ
            </a>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
              Admin
            </Link>
          </nav>

          {/* Action Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {currentUser ? (
              <Link
                href={currentUser.role === 'admin' ? '/admin' : '/dashboard'}
                className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-all"
              >
                <span className="sm:hidden">
                  {currentUser.role === 'admin' ? 'Admin' : 'Workspace'}
                </span>
                <span className="hidden sm:inline">
                  {currentUser.role === 'admin'
                    ? 'Open Admin Console'
                    : `Open ${currentCompany?.name || 'Workspace'}`}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-2.5 sm:px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center gap-1 px-3 sm:px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-all whitespace-nowrap"
                >
                  <span className="sm:hidden">Get Started</span>
                  <span className="hidden sm:inline">Register Company</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </>
            )}

            {/* Mobile Drawer Trigger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 cursor-pointer"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Clean Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3">
            <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
              {[
                ['#infographics', 'Live Telemetry'],
                ['#how-it-works', 'How It Works'],
                ['#features', 'Features'],
                ['#seo-guide', 'Industries'],
                ['#faq', 'FAQ'],
              ].map(([href, label]) => (
                <a
                  key={href}
                  href={href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-slate-700 hover:text-blue-700"
                >
                  {label}
                </a>
              ))}
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 flex items-center gap-1.5"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Admin Console</span>
              </Link>
            </div>
            {!currentUser && (
              <div className="pt-2 border-t border-slate-100 flex gap-2">
                <Link
                  href="/register?type=staff"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold text-center"
                >
                  Supervisor / Engineer Join
                </Link>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-20 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-blue-800 text-[11px] sm:text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span>{cms.heroBadge}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight text-slate-900 leading-[1.12]">
              {cms.heroHeadline}{' '}
              <span className="text-blue-600">{cms.heroHighlight}</span>
            </h1>

            <p className="text-sm sm:text-base text-slate-600 max-w-xl leading-relaxed">
              {cms.heroSubheadline}
            </p>

            {/* Primary Mobile + Desktop CTA Stack */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
              <Link
                href={currentUser ? (currentUser.role === 'admin' ? '/admin' : '/dashboard') : '/register'}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-sm shadow-blue-600/20 transition-all"
              >
                <Building2 className="w-4 h-4" />
                <span>
                  {currentUser
                    ? currentUser.role === 'admin'
                      ? 'Open Admin Console'
                      : 'Open Workspace'
                    : cms.primaryCtaLabel}
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              {!currentUser && (
                <Link
                  href="/register?type=staff"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 font-semibold text-sm transition-all"
                >
                  <HardHat className="w-4 h-4 text-blue-600" />
                  <span>{cms.secondaryCtaLabel}</span>
                </Link>
              )}
            </div>

            {/* Key Guarantees Strip */}
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-3 sm:gap-5 pt-2 text-[11px] sm:text-xs font-medium text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                Reports Hidden for Supervisors
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                2.10 Decimal L×B×H Engine
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                Signed BOQ PDF Vault
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                Native Mobile Bottom Dock
              </span>
            </div>
          </div>

          {/* Right Live Native Telemetry Infographic Card (Clean Crisp Light/Indigo Aesthetic) */}
          <div className="lg:col-span-6">
            <div className="rounded-3xl border border-slate-200 bg-slate-950 text-white p-4 sm:p-6 shadow-xl space-y-4">
              {/* Top App Window Bar */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shrink-0" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                  <span className="ml-1.5 text-xs font-semibold text-slate-200 truncate">
                    Live Site Valuation &amp; Cost Telemetry
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 rounded-full shrink-0">
                  <TrendingUp className="w-3 h-3" />
                  Auto-Sync
                </span>
              </div>

              {/* Mini KPI Bento inside Preview */}
              <div className="grid grid-cols-3 gap-2.5">
                <div className="rounded-2xl bg-slate-900 border border-slate-800 p-3">
                  <div className="text-[10px] text-slate-400">Earned BOQ</div>
                  <div className="text-sm sm:text-base font-bold text-emerald-400 font-mono mt-0.5">
                    68.4%
                  </div>
                </div>
                <div className="rounded-2xl bg-slate-900 border border-slate-800 p-3">
                  <div className="text-[10px] text-slate-400">Cost Control</div>
                  <div className="text-sm sm:text-base font-bold text-blue-400 font-mono mt-0.5">
                    +18.2%
                  </div>
                </div>
                <div className="rounded-2xl bg-slate-900 border border-slate-800 p-3">
                  <div className="text-[10px] text-slate-400">Verified MB</div>
                  <div className="text-sm sm:text-base font-bold text-amber-400 font-mono mt-0.5">
                    94.0%
                  </div>
                </div>
              </div>

              {/* SVG Area Graph: Earned BOQ vs Site Expense */}
              <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-200">
                    Cumulative BOQ Value vs. Actual Site Spend
                  </span>
                  <div className="flex items-center gap-3 text-[10px]">
                    <span className="inline-flex items-center gap-1 text-emerald-400">
                      <span className="w-2 h-2 rounded-full bg-emerald-400" /> Earned BOQ
                    </span>
                    <span className="inline-flex items-center gap-1 text-blue-400">
                      <span className="w-2 h-2 rounded-full bg-blue-400" /> Actual Expense
                    </span>
                  </div>
                </div>

                <svg viewBox="0 0 420 130" className="w-full h-32 sm:h-36 overflow-visible">
                  <defs>
                    <linearGradient id="boqGradBlue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10B981" stopOpacity="0.35" />
                      <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
                    </linearGradient>
                    <linearGradient id="costGradBlue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.3" />
                      <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  <line x1="0" y1="22" x2="420" y2="22" stroke="#1E293B" strokeDasharray="3 3" />
                  <line x1="0" y1="60" x2="420" y2="60" stroke="#1E293B" strokeDasharray="3 3" />
                  <line x1="0" y1="98" x2="420" y2="98" stroke="#1E293B" strokeDasharray="3 3" />

                  <path
                    d="M 10 100 C 70 90, 115 68, 170 55 C 225 42, 280 28, 335 18 L 410 10 L 410 110 L 10 110 Z"
                    fill="url(#boqGradBlue)"
                  />
                  <path
                    d="M 10 100 C 70 90, 115 68, 170 55 C 225 42, 280 28, 335 18 L 410 10"
                    fill="none"
                    stroke="#10B981"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />

                  <path
                    d="M 10 104 C 70 96, 115 84, 170 76 C 225 68, 280 56, 335 46 L 410 36 L 410 110 L 10 110 Z"
                    fill="url(#costGradBlue)"
                  />
                  <path
                    d="M 10 104 C 70 96, 115 84, 170 76 C 225 68, 280 56, 335 46 L 410 36"
                    fill="none"
                    stroke="#3B82F6"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />

                  {[
                    [10, 100],
                    [170, 55],
                    [335, 18],
                    [410, 10],
                  ].map(([cx, cy], i) => (
                    <circle
                      key={i}
                      cx={cx}
                      cy={cy}
                      r="3.5"
                      fill="#10B981"
                      stroke="#020617"
                      strokeWidth="1.5"
                    />
                  ))}
                  {['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4', 'Wk 5'].map((wk, idx) => (
                    <text
                      key={wk}
                      x={12 + idx * 95}
                      y="126"
                      fill="#94A3B8"
                      fontSize="10"
                      fontFamily="monospace"
                    >
                      {wk}
                    </text>
                  ))}
                </svg>
              </div>

              {/* Bottom Infographic Split: Cost Donut + Mobile Sample Field Card */}
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-3.5 flex items-center gap-3">
                  <svg viewBox="0 0 64 64" className="w-14 h-14 shrink-0 -rotate-90">
                    <circle cx="32" cy="32" r="24" fill="none" stroke="#1E293B" strokeWidth="8" />
                    <circle
                      cx="32"
                      cy="32"
                      r="24"
                      fill="none"
                      stroke="#3B82F6"
                      strokeWidth="8"
                      strokeDasharray="74 151"
                    />
                    <circle
                      cx="32"
                      cy="32"
                      r="24"
                      fill="none"
                      stroke="#F59E0B"
                      strokeWidth="8"
                      strokeDasharray="38 151"
                      strokeDashoffset="-74"
                    />
                    <circle
                      cx="32"
                      cy="32"
                      r="24"
                      fill="none"
                      stroke="#10B981"
                      strokeWidth="8"
                      strokeDasharray="39 151"
                      strokeDashoffset="-112"
                    />
                  </svg>
                  <div className="text-[11px] space-y-1">
                    <div className="font-bold text-slate-100">Site Cost Breakdown</div>
                    <div className="text-blue-300">● Materials 49%</div>
                    <div className="text-amber-300">● Fleet &amp; Fuel 25%</div>
                    <div className="text-emerald-300">● Labor &amp; Camp 26%</div>
                  </div>
                </div>

                <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-3.5 flex flex-col justify-center space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-slate-100">Sample MB Auto-Calc</span>
                    <span className="font-mono text-emerald-400 font-bold">22.68 cumec</span>
                  </div>
                  <div className="text-[10px] font-mono text-slate-400 bg-slate-950 rounded-lg px-2.5 py-1.5 border border-slate-800">
                    Excavation • Drain • 2 × 4.50 × 2.10 × 1.20
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* INFOGRAPHIC SECTION 1: Automated Data Flow & Cost Telemetry Visual */}
      <section id="infographics" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 w-full space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-blue-700">
              <BarChart3 className="w-3.5 h-3.5" />
              Visual Architecture Infographic
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1.5">
              From Field Measurement to Locked Head Office Report
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
              Every quantity measured on site flows automatically into Master BOQ progress and Head Office P&amp;L—while
              financial totals remain invisible to site-level data entry accounts.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 shadow-2xs w-fit">
            <Zap className="w-4 h-4 text-amber-500" />
            <span>Zero Manual Excel Re-Entry</span>
          </div>
        </div>

        {/* Visual Pipeline Diagram Cards */}
        <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-8 shadow-xs space-y-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 relative">
            {[
              {
                stage: 'Stage 01',
                title: 'Field Capture',
                actor: 'Site Supervisor',
                color: 'bg-amber-50 border-amber-200 text-amber-800',
                badge: 'Reports Hidden',
                detail: 'Logs L×B×H (e.g. 2.10m), labor headcount, material challans, and diesel fuel on mobile.',
                metric: '2 × 4.50 × 2.10 × 1.20',
              },
              {
                stage: 'Stage 02',
                title: 'Auto Formula Engine',
                actor: 'Real-Time Engine',
                color: 'bg-blue-50 border-blue-200 text-blue-800',
                badge: 'Zero Rounding Errors',
                detail: 'Computes cumec, sqm, and rm totals, matches manual BOQ codes, and tallies daily costs.',
                metric: '= 22.68 cumec',
              },
              {
                stage: 'Stage 03',
                title: 'Technical Audit',
                actor: 'Site Engineer',
                color: 'bg-sky-50 border-sky-200 text-sky-800',
                badge: 'Locks Supervisor Edits',
                detail: 'Reviews site quantities and challans against signed Estimate PDFs; Verifies or flags revisions.',
                metric: 'Status: Verified',
              },
              {
                stage: 'Stage 04',
                title: 'Final Sign-Off',
                actor: 'Company Head Office',
                color: 'bg-emerald-50 border-emerald-200 text-emerald-800',
                badge: 'Immutable Audit Lock',
                detail: 'Approves verified entries and exports formatted PDF statements & Excel CSV sheets.',
                metric: 'PDF & CSV Ready',
              },
            ].map((item) => (
              <div
                key={item.stage}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-bold text-slate-500">{item.stage}</span>
                    <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${item.color}`}>
                      {item.badge}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                  <div className="text-[11px] font-semibold text-blue-700">{item.actor}</div>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.detail}</p>
                </div>
                <div className="pt-2 border-t border-slate-200/80 font-mono text-[11px] font-bold text-slate-800">
                  {item.metric}
                </div>
              </div>
            ))}
          </div>

          {/* Infographic 2: Dual Metric Benchmarks (Mobile Native vs Spreadsheet) */}
          <div className="grid lg:grid-cols-12 gap-6 pt-2 border-t border-slate-100">
            <div className="lg:col-span-7 rounded-2xl bg-slate-50 border border-slate-200/80 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Unit Auto-Calculation Matrix (Built for Civil Quantities)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Automatic formula switches cleanly based on selected unit
                  </p>
                </div>
                <Calculator className="w-5 h-5 text-blue-600 shrink-0" />
              </div>

              <div className="grid sm:grid-cols-3 gap-3 text-xs">
                <div className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-blue-700">cumec (m³)</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 font-semibold">
                      3D Volume
                    </span>
                  </div>
                  <div className="font-mono text-[11px] font-semibold text-slate-800">N × L × B × H</div>
                  <p className="text-[11px] text-slate-500">Excavation, PCC, RCC, Retaining Wall</p>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-emerald-700">sqm (m²)</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-semibold">
                      2D Area
                    </span>
                  </div>
                  <div className="font-mono text-[11px] font-semibold text-slate-800">N × L × B</div>
                  <p className="text-[11px] text-slate-500">Brick Soling, Formwork, Plaster, Sub-base</p>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-amber-700">rm / kg / nos</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 font-semibold">
                      Linear / Count
                    </span>
                  </div>
                  <div className="font-mono text-[11px] font-semibold text-slate-800">N × L or N</div>
                  <p className="text-[11px] text-slate-500">Drain Kerb, Pipe Line, Rebar, Hume Pipe</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white p-5 flex flex-col justify-between space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-blue-200">
                    Role Privacy Infographic
                  </span>
                  <h3 className="text-base font-bold mt-1">
                    Why Site Supervisors Never See Profit &amp; Loss
                  </h3>
                </div>
                <Smartphone className="w-5 h-5 text-blue-200 shrink-0" />
              </div>

              <div className="space-y-2 text-xs">
                {[
                  ['BOQ Contract Rates & NPR Amounts', 'Hidden for Supervisor'],
                  ['Daily Profit / (Loss) Charts', 'Hidden for Supervisor'],
                  ['Head Office PDF & Financial CSVs', 'Engineer & Company Only'],
                  ['Daily Operational Counts & MB Entry', 'Full Field Access'],
                ].map(([label, tag]) => (
                  <div
                    key={label}
                    className="flex items-center justify-between bg-white/10 border border-white/15 rounded-xl px-3 py-2"
                  >
                    <span className="text-blue-50 font-medium">{label}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-blue-800 shrink-0">
                      {tag}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS (4-Step Timeline Driven by CMS) */}
      <section id="how-it-works" className="bg-white border-y border-slate-200 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-widest text-blue-700">
              How Swastik Construct Works
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1.5">
              Go From Zero Setup to Live Site Reporting in Minutes
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {cms.steps.map((s) => (
              <div
                key={s.step}
                className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 space-y-3 hover:border-blue-300 hover:bg-white transition-all"
              >
                <div className="flex items-center justify-between">
                  <span className="w-9 h-9 rounded-xl bg-blue-600 text-white font-mono text-xs font-bold flex items-center justify-center shadow-xs">
                    {s.step}
                  </span>
                  <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                    {s.roleTag}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 leading-snug">{s.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DETAILED FEATURES GRID (Driven by CMS) */}
      <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 w-full space-y-8">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-widest text-blue-700">
            Detailed Platform Capabilities
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1.5">
            Built Specifically for Construction Field &amp; Office Teams
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {cms.features.map((feat, idx) => {
            const Icon = FEATURE_ICONS[idx % FEATURE_ICONS.length];
            return (
              <div
                key={feat.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs hover:shadow-md hover:border-blue-200 transition-all space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-100 text-blue-700 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                    {feat.badge}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900">{feat.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* SEO PROSPECTIVE CONTENT: Use Cases & Excel Comparison */}
      <section id="seo-guide" className="bg-white border-y border-slate-200 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Who It Is Built For */}
          <div className="space-y-6">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-widest text-blue-700">
                Construction Sectors &amp; Workflows
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1.5">
                Designed for Infrastructure, Building &amp; Municipal Contractors
              </h2>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  title: 'Road, Culvert & Drain Projects',
                  desc: 'Log excavation, gabion walls, brick soling, PCC, and RCC running meters or cubic volumes daily.',
                },
                {
                  title: 'Commercial & Residential Builds',
                  desc: 'Separate BOQ valuation by tower or block while monitoring steel, cement, and shuttering labor costs.',
                },
                {
                  title: 'Municipal & Ward Contracts',
                  desc: 'Keep signed & stamped Estimate PDFs attached directly alongside verified engineer measurement sheets.',
                },
                {
                  title: 'Fleet & Sub-Contractor Sites',
                  desc: 'Reconcile excavator hourly rentals, tipper trips, diesel liters, and fooding/camp expenses in one ledger.',
                },
              ].map((sector) => (
                <div
                  key={sector.title}
                  className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 space-y-2"
                >
                  <h3 className="text-sm font-bold text-slate-900">{sector.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{sector.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Paper / Excel vs Swastik Construct Comparison */}
          <div className="rounded-3xl border border-slate-200 bg-[#F8FAFC] p-5 sm:p-8 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                  Why Contractors Upgrade from Manual Excel &amp; WhatsApp Photos
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Side-by-side comparison of legacy site reporting vs. Swastik Construct ERP
                </p>
              </div>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 hover:text-blue-800"
              >
                Start Free Company Workspace <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid md:grid-cols-2 gap-4 text-xs">
              <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-2.5">
                <div className="font-bold text-slate-500 uppercase tracking-wider text-[11px]">
                  Manual Excel &amp; Paper Registers
                </div>
                <ul className="space-y-2 text-slate-600">
                  <li>✕ Supervisors call or send blurry notebook photos on WhatsApp</li>
                  <li>✕ Engineers waste hours re-typing L×B×H into spreadsheets</li>
                  <li>✕ Anyone can alter yesterday’s quantities without an audit trail</li>
                  <li>✕ Contract BOQ rates &amp; project profit get leaked across site staff</li>
                </ul>
              </div>
              <div className="rounded-2xl bg-blue-600 text-white p-5 space-y-2.5 shadow-sm">
                <div className="font-bold text-blue-100 uppercase tracking-wider text-[11px]">
                  Swastik Construct ERP
                </div>
                <ul className="space-y-2 text-blue-50 font-medium">
                  <li>✓ Native mobile field entry cards preserve exact 2.10m decimals</li>
                  <li>✓ Auto-calculates cumec / sqm / rm and BOQ earned value instantly</li>
                  <li>✓ Engineer Verify &amp; Company Approve buttons lock entries permanently</li>
                  <li>✓ Blind supervisor mode hides financial P&amp;L while keeping site flow fast</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SEO FAQ ACCORDION (Driven by CMS) */}
      <section id="faq" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 w-full space-y-6">
        <div className="text-center space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-blue-700">
            Frequently Asked Questions
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Answers for Site Supervisors, Engineers &amp; Directors
          </h2>
        </div>

        <div className="space-y-3">
          {cms.faqs.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl bg-white border border-slate-200 overflow-hidden transition-all"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <span className="text-xs sm:text-sm font-bold text-slate-900">{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
                      isOpen ? 'rotate-180 text-blue-600' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Clean Architectural Footer */}
      <footer className="mt-auto bg-slate-950 text-slate-300 border-t border-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-8 text-xs">
          <div className="space-y-3 sm:col-span-2">
            <BrandLogo size="sm" dark subtitle="Multi-Company Construction ERP" />
            <p className="text-slate-400 max-w-md leading-relaxed">
              Built for civil construction companies, site engineers, and field supervisors to manage BOQ progress,
              precision measurement books, signed estimates, and verified site costs in real time.
            </p>
          </div>
          <div className="space-y-2.5">
            <div className="font-bold text-white uppercase tracking-wider text-[11px]">Workspace</div>
            <div className="flex flex-col gap-2">
              <Link href="/register" className="hover:text-blue-400 transition-colors">
                Register Construction Company
              </Link>
              <Link href="/register?type=staff" className="hover:text-blue-400 transition-colors">
                Register Supervisor / Engineer
              </Link>
              <Link href="/login" className="hover:text-blue-400 transition-colors">
                Sign In
              </Link>
              <Link href="/admin" className="text-blue-400 hover:text-blue-300 font-semibold">
                Platform Admin Console
              </Link>
            </div>
          </div>
          <div className="space-y-2.5">
            <div className="font-bold text-white uppercase tracking-wider text-[11px]">Capabilities</div>
            <div className="flex flex-col gap-2 text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-blue-400" /> Head Office PDF Reports
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" /> Excel CSV Exports
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-sky-400" /> Signed BOQ &amp; Estimate Vault
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-amber-400" /> Fleet &amp; Fuel Tracking
              </span>
            </div>
          </div>
        </div>
        <div className="border-t border-slate-900 py-4 text-center text-[11px] text-slate-500">
          © 2026 Swastik Construct ERP. Multi-Company Civil Construction SaaS.
        </div>
      </footer>
    </div>
  );
}
