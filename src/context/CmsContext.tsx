'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { CmsConfig } from '@/types/construction';

const CMS_STORAGE_KEY = 'swastik_saas_cms_v1';

export const DEFAULT_CMS_CONFIG: CmsConfig = {
  announcementEnabled: true,
  announcementBadge: 'v2.4 Native Field UI',
  announcementText:
    'Built for Multi-Company Civil Contractors: 3-Tier Supervisor -> Engineer -> Head Office Control + Signed BOQ Vault.',
  heroBadge: 'Multi-Company Construction ERP & Site Control',
  heroHeadline: 'Real-Time BOQ, MB & Site Cost Control,',
  heroHighlight: 'Engineered for Field & Head Office.',
  heroSubheadline:
    'Eliminate Excel billing errors and delayed site reporting. Capture exact L×B×H decimal measurements (2.10 m) from mobile, route quantities for Site Engineer verification, and export signed Head Office PDF & Excel CSVs.',
  primaryCtaLabel: 'Register Construction Company',
  secondaryCtaLabel: 'Supervisor / Engineer Sign Up',
  seoTitle: 'Swastik Construct ERP — Multi-Company BOQ, MB & Site Cost Control SaaS',
  seoDescription:
    'Mobile-first construction ERP software for civil contractors, project managers, site engineers, and supervisors. Track BOQ progress, L×B×H Measurement Books, labor, material challans, and fleet diesel costs in real time.',
  seoKeywords:
    'Construction ERP Software, BOQ Progress Tracker, Digital Measurement Book MB, Civil Engineering Cost Control, Site Supervisor App, Nepal Construction Billing',
  steps: [
    {
      step: '01',
      title: 'Register Company & Generate Join Code',
      desc: 'Create an isolated multi-tenant workspace for your construction firm and receive a unique Staff Join Code (e.g., SWK-4821).',
      roleTag: 'Company Admin',
    },
    {
      step: '02',
      title: 'Upload Signed BOQ & Assign Site Team',
      desc: 'Store signed & stamped Contract BOQ PDFs and municipal Estimates inside each project vault, then assign Site Supervisors & Engineers.',
      roleTag: 'Head Office',
    },
    {
      step: '03',
      title: 'Capture Daily Field Work (L × B × H)',
      desc: 'Site Supervisors log excavation, soling, drain, foundation, wall, labor, materials, and diesel fuel using precision mobile cards—with financial P&L hidden.',
      roleTag: 'Site Supervisor',
    },
    {
      step: '04',
      title: 'Engineer Verify -> Company Approve & Export',
      desc: 'Site Engineers verify quantities on the spot, and Head Office approves & locks entries before exporting PDF/CSV statements.',
      roleTag: 'Engineer & Company',
    },
  ],
  features: [
    {
      id: 'feat-mb',
      title: 'Precision L × B × H & Auto Unit Engine',
      desc: 'Supports exact decimals (2.10, 0.65) with automatic quantity formulas for cumec (N×L×B×H), sqm (N×L×B), rm (N×L), kg, and nos.',
      badge: 'Measurement Book',
    },
    {
      id: 'feat-privacy',
      title: 'Blind Supervisor Governance',
      desc: 'Financial P&L charts, unit rates, and Head Office exports stay strictly hidden from Site Supervisors while operational logs stay accessible.',
      badge: 'Access Control',
    },
    {
      id: 'feat-vault',
      title: 'Signed Contract BOQ & Estimate Vault',
      desc: 'Per-project IndexedDB document repository for signed & stamped Contract BOQ PDFs, approved municipal estimates, and drawings.',
      badge: 'Document Vault',
    },
    {
      id: 'feat-ledger',
      title: 'Manpower, Material & Fleet Diesel Ledgers',
      desc: 'Daily skilled/unskilled labor + OT wages, supplier material challans, excavator/tipper rentals, fuel consumption, and site camp expenses.',
      badge: 'Site Expenses',
    },
    {
      id: 'feat-workflow',
      title: '3-Tier Entry -> Verify -> Approve Lock',
      desc: 'Prevents unauthorized edits: verified logs lock against supervisor tampering, and approved logs lock permanently for audit integrity.',
      badge: 'Audit Trail',
    },
    {
      id: 'feat-export',
      title: 'Head Office PDF, Excel CSV & WhatsApp Dispatch',
      desc: 'One-click formatted PDF reports with Prepared / Verified / Approved signature blocks, 9 CSV sheet exports, and instant mobile summaries.',
      badge: 'Reporting',
    },
  ],
  faqs: [
    {
      q: 'How does Swastik Construct ERP hide financial reports from Site Supervisors?',
      a: 'Role-Based Access Control (RBAC) automatically removes P&L summaries, BOQ unit rates, Head Office report tabs, and PDF/CSV export triggers for accounts signed in with the Site Supervisor role—while still showing operational entry counts (Pending, Verified, Approved).',
    },
    {
      q: 'How are L × B × H dimensions calculated for Excavation, Soling, and Walls?',
      a: 'Select your work activity category (Excavation, Soling, PCC, RCC, Masonry), structure (Drain, Foundation, Wall, Culvert), and unit. Cumec calculates No × L × B × H, Sqm calculates No × L × B, and Running Meter calculates No × L—preserving exact trailing decimals like 2.10.',
    },
    {
      q: 'Can multiple construction companies use the platform without seeing each other’s projects?',
      a: 'Yes. Every company receives an isolated Company ID and private Join Code. Staff registering with a Join Code only access projects explicitly assigned to them inside their parent company.',
    },
    {
      q: 'Where are Signed & Stamped Contract BOQ and Project Estimate PDFs stored?',
      a: 'Uploaded PDF and image scans are indexed per project inside browser IndexedDB document storage, allowing instant in-app previewing and offline-friendly downloads without cluttering text storage.',
    },
    {
      q: 'What can the Platform Super Admin manage in the Admin Console?',
      a: 'The /admin console centralizes cross-company Reports & P&L analytics, live Homepage CMS editing (headline, steps, features, SEO metadata, FAQs), complete JSON Data backup/restore, and User & Company management.',
    },
  ],
  updatedAt: '2026-12-17T00:00:00.000Z',
};

interface CmsContextValue {
  cms: CmsConfig;
  hydrated: boolean;
  updateCms: (updates: Partial<CmsConfig>) => void;
  resetCms: () => void;
}

const CmsContext = createContext<CmsContextValue | null>(null);

export function CmsProvider({ children }: { children: React.ReactNode }) {
  const [cms, setCms] = useState<CmsConfig>(DEFAULT_CMS_CONFIG);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CMS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<CmsConfig>;
        setCms({ ...DEFAULT_CMS_CONFIG, ...parsed });
      }
    } catch {
      // ignore
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CMS_STORAGE_KEY, JSON.stringify(cms));
    } catch {
      // ignore
    }
  }, [cms, hydrated]);

  const updateCms = (updates: Partial<CmsConfig>) => {
    setCms((prev) => ({
      ...prev,
      ...updates,
      updatedAt: new Date().toISOString(),
    }));
  };

  const resetCms = () => {
    setCms({ ...DEFAULT_CMS_CONFIG, updatedAt: new Date().toISOString() });
  };

  return (
    <CmsContext.Provider value={{ cms, hydrated, updateCms, resetCms }}>
      {children}
    </CmsContext.Provider>
  );
}

export function useCms() {
  const ctx = useContext(CmsContext);
  if (!ctx) throw new Error('useCms must be used within CmsProvider');
  return ctx;
}
