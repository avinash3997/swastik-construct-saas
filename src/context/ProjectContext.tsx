'use client';

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  BOQItem,
  DailyWorkEntry,
  DocumentCategory,
  EntryStatus,
  FoodMiscEntry,
  LaborEntry,
  MachineFuelEntry,
  MaterialEntry,
  MBEntry,
  Project,
  ProjectDocumentMeta,
  ProjectSummary,
  UserRole,
} from '@/types/construction';
import { computeProjectSummary } from '@/lib/calculations';
import { deleteDocumentBlob, readFileAsDataUrl, saveDocumentBlob } from '@/lib/docStorage';
import { useAuth } from '@/context/AuthContext';

const PROJECTS_KEY = 'swastik_saas_projects_v2';
const ACTIVE_PROJECT_KEY = 'swastik_saas_active_id_v2';

export type LogCollectionKey =
  | 'mbEntries'
  | 'dailyWorkLogs'
  | 'laborLogs'
  | 'materialLogs'
  | 'machineFuelLogs'
  | 'foodMiscLogs';

interface ProjectContextValue {
  allProjects: Project[]; // Full platform list for Super Admin
  projects: Project[]; // Scoped to current user & company
  activeProject: Project | null;
  activeSummary: ProjectSummary | null;
  setActiveProjectId: (id: string) => void;
  deleteProjectByAdmin: (projectId: string) => void;
  importProjectsSnapshot: (items: Project[]) => void;
  createProject: (data: {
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
  updateProjectMeta: (updates: Partial<Project>) => void;
  toggleStaffAssignment: (projectId: string, userId: string, role: 'supervisor' | 'engineer') => void;

  // BOQ CRUD
  addBoqItem: (item: Omit<BOQItem, 'id'>) => void;
  updateBoqItem: (id: string, updates: Partial<BOQItem>) => void;
  deleteBoqItem: (id: string) => void;

  // MB CRUD
  addMbEntry: (entry: Omit<MBEntry, 'id'>) => void;
  updateMbEntry: (id: string, updates: Partial<MBEntry>) => void;
  deleteMbEntry: (id: string) => void;

  // Daily Work CRUD
  addDailyWork: (entry: Omit<DailyWorkEntry, 'id'>) => void;
  updateDailyWork: (id: string, updates: Partial<DailyWorkEntry>) => void;
  deleteDailyWork: (id: string) => void;

  // Labor CRUD
  addLaborLog: (entry: Omit<LaborEntry, 'id'>) => void;
  updateLaborLog: (id: string, updates: Partial<LaborEntry>) => void;
  deleteLaborLog: (id: string) => void;

  // Material CRUD
  addMaterialLog: (entry: Omit<MaterialEntry, 'id'>) => void;
  updateMaterialLog: (id: string, updates: Partial<MaterialEntry>) => void;
  deleteMaterialLog: (id: string) => void;

  // Machine & Fuel CRUD
  addMachineFuelLog: (entry: Omit<MachineFuelEntry, 'id'>) => void;
  updateMachineFuelLog: (id: string, updates: Partial<MachineFuelEntry>) => void;
  deleteMachineFuelLog: (id: string) => void;

  // Food & Misc CRUD
  addFoodMiscLog: (entry: Omit<FoodMiscEntry, 'id'>) => void;
  updateFoodMiscLog: (id: string, updates: Partial<FoodMiscEntry>) => void;
  deleteFoodMiscLog: (id: string) => void;

  // 3-Tier Workflow Status
  setLogStatus: (
    collection: LogCollectionKey,
    id: string,
    status: EntryStatus,
    reviewNote?: string
  ) => void;

  // Project Documents CRUD
  addProjectDocument: (
    meta: { category: DocumentCategory; title: string; isSignedStamped: boolean },
    file: File
  ) => Promise<void>;
  deleteProjectDocument: (id: string) => Promise<void>;
}

const ProjectContext = createContext<ProjectContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function ProjectProvider({ children }: { children: React.ReactNode }) {
  const { currentUser, currentCompany } = useAuth();
  const [allProjects, setAllProjects] = useState<Project[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(PROJECTS_KEY);
      const savedActive = localStorage.getItem(ACTIVE_PROJECT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Project[];
        if (Array.isArray(parsed)) {
          setAllProjects(parsed);
        }
      }
      if (savedActive) setActiveId(savedActive);
    } catch {
      // ignore
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(PROJECTS_KEY, JSON.stringify(allProjects));
      if (activeId) localStorage.setItem(ACTIVE_PROJECT_KEY, activeId);
    } catch {
      // ignore
    }
  }, [allProjects, activeId, hydrated]);

  // Scope projects strictly by Company & Role assignment
  const projects = useMemo(() => {
    if (!currentUser || !currentCompany) return [];
    const compProjects = allProjects.filter((p) => p.companyId === currentCompany.id);
    if (currentUser.role === 'company') return compProjects;
    if (currentUser.role === 'supervisor') {
      return compProjects.filter((p) => p.assignedSupervisorIds.includes(currentUser.id));
    }
    return compProjects.filter((p) => p.assignedEngineerIds.includes(currentUser.id));
  }, [allProjects, currentUser, currentCompany]);

  const activeProject = useMemo(() => {
    if (projects.length === 0) return null;
    return projects.find((p) => p.id === activeId) || projects[0];
  }, [projects, activeId]);

  const activeSummary = useMemo(
    () => (activeProject ? computeProjectSummary(activeProject) : null),
    [activeProject]
  );

  const mutateActive = (updater: (proj: Project) => Project) => {
    if (!activeProject) return;
    setAllProjects((prev) =>
      prev.map((p) =>
        p.id === activeProject.id
          ? { ...updater(p), updatedAt: new Date().toISOString() }
          : p
      )
    );
  };

  const createProject: ProjectContextValue['createProject'] = (data) => {
    if (!currentCompany) return;
    const newProj: Project = {
      id: makeId('proj'),
      companyId: currentCompany.id,
      assignedSupervisorIds: data.assignedSupervisorIds || [],
      assignedEngineerIds: data.assignedEngineerIds || [],
      name: data.name,
      contractId: data.contractId,
      client: data.client,
      location: data.location,
      duration: data.duration,
      currency: 'NPR (Rs.)',
      supervisorName: data.supervisorName || 'Unassigned',
      subEngineerName: data.subEngineerName || 'Unassigned',
      targetMarginPct: data.targetMarginPct || 15,
      status: 'Active',
      updatedAt: new Date().toISOString(),
      boqItems: [
        {
          id: makeId('boq'),
          code: 'BOQ-01',
          description: 'Site Clearing & Earthwork Excavation',
          unit: 'cum',
          contractQty: 100,
          unitRate: 320,
        },
      ],
      mbEntries: [],
      dailyWorkLogs: [],
      laborLogs: [],
      materialLogs: [],
      machineFuelLogs: [],
      foodMiscLogs: [],
      documents: [],
    };
    setAllProjects((prev) => [...prev, newProj]);
    setActiveId(newProj.id);
  };

  const updateProjectMeta = (updates: Partial<Project>) => {
    mutateActive((p) => ({ ...p, ...updates }));
  };

  const toggleStaffAssignment: ProjectContextValue['toggleStaffAssignment'] = (
    projectId,
    userId,
    role
  ) => {
    setAllProjects((prev) =>
      prev.map((p) => {
        if (p.id !== projectId) return p;
        const field = role === 'supervisor' ? 'assignedSupervisorIds' : 'assignedEngineerIds';
        const current = p[field] || [];
        const exists = current.includes(userId);
        const updated = exists ? current.filter((id) => id !== userId) : [...current, userId];
        return { ...p, [field]: updated, updatedAt: new Date().toISOString() };
      })
    );
  };

  const auditDefaults = () => ({
    status: 'Pending Verification' as EntryStatus,
    enteredBy: currentUser?.name || 'Site Supervisor',
  });

  const value: ProjectContextValue = {
    allProjects,
    projects,
    activeProject,
    activeSummary,
    setActiveProjectId: setActiveId,
    deleteProjectByAdmin: (projectId: string) =>
      setAllProjects((prev) => prev.filter((p) => p.id !== projectId)),
    importProjectsSnapshot: (items: Project[]) => {
      if (Array.isArray(items)) setAllProjects(items);
    },
    createProject,
    updateProjectMeta,
    toggleStaffAssignment,

    addBoqItem: (item) =>
      mutateActive((p) => ({ ...p, boqItems: [...p.boqItems, { ...item, id: makeId('boq') }] })),
    updateBoqItem: (id, updates) =>
      mutateActive((p) => ({
        ...p,
        boqItems: p.boqItems.map((b) => (b.id === id ? { ...b, ...updates } : b)),
      })),
    deleteBoqItem: (id) =>
      mutateActive((p) => ({ ...p, boqItems: p.boqItems.filter((b) => b.id !== id) })),

    addMbEntry: (entry) =>
      mutateActive((p) => ({
        ...p,
        mbEntries: [...p.mbEntries, { ...auditDefaults(), ...entry, id: makeId('mb') }],
      })),
    updateMbEntry: (id, updates) =>
      mutateActive((p) => ({
        ...p,
        mbEntries: p.mbEntries.map((m) => (m.id === id ? { ...m, ...updates } : m)),
      })),
    deleteMbEntry: (id) =>
      mutateActive((p) => ({ ...p, mbEntries: p.mbEntries.filter((m) => m.id !== id) })),

    addDailyWork: (entry) =>
      mutateActive((p) => ({
        ...p,
        dailyWorkLogs: [...p.dailyWorkLogs, { ...auditDefaults(), ...entry, id: makeId('dw') }],
      })),
    updateDailyWork: (id, updates) =>
      mutateActive((p) => ({
        ...p,
        dailyWorkLogs: p.dailyWorkLogs.map((d) => (d.id === id ? { ...d, ...updates } : d)),
      })),
    deleteDailyWork: (id) =>
      mutateActive((p) => ({ ...p, dailyWorkLogs: p.dailyWorkLogs.filter((d) => d.id !== id) })),

    addLaborLog: (entry) =>
      mutateActive((p) => ({
        ...p,
        laborLogs: [...p.laborLogs, { ...auditDefaults(), ...entry, id: makeId('lb') }],
      })),
    updateLaborLog: (id, updates) =>
      mutateActive((p) => ({
        ...p,
        laborLogs: p.laborLogs.map((l) => (l.id === id ? { ...l, ...updates } : l)),
      })),
    deleteLaborLog: (id) =>
      mutateActive((p) => ({ ...p, laborLogs: p.laborLogs.filter((l) => l.id !== id) })),

    addMaterialLog: (entry) =>
      mutateActive((p) => ({
        ...p,
        materialLogs: [...p.materialLogs, { ...auditDefaults(), ...entry, id: makeId('mt') }],
      })),
    updateMaterialLog: (id, updates) =>
      mutateActive((p) => ({
        ...p,
        materialLogs: p.materialLogs.map((m) => (m.id === id ? { ...m, ...updates } : m)),
      })),
    deleteMaterialLog: (id) =>
      mutateActive((p) => ({ ...p, materialLogs: p.materialLogs.filter((m) => m.id !== id) })),

    addMachineFuelLog: (entry) =>
      mutateActive((p) => ({
        ...p,
        machineFuelLogs: [
          ...p.machineFuelLogs,
          { ...auditDefaults(), ...entry, id: makeId('mf') },
        ],
      })),
    updateMachineFuelLog: (id, updates) =>
      mutateActive((p) => ({
        ...p,
        machineFuelLogs: p.machineFuelLogs.map((m) => (m.id === id ? { ...m, ...updates } : m)),
      })),
    deleteMachineFuelLog: (id) =>
      mutateActive((p) => ({
        ...p,
        machineFuelLogs: p.machineFuelLogs.filter((m) => m.id !== id),
      })),

    addFoodMiscLog: (entry) =>
      mutateActive((p) => ({
        ...p,
        foodMiscLogs: [...p.foodMiscLogs, { ...auditDefaults(), ...entry, id: makeId('fm') }],
      })),
    updateFoodMiscLog: (id, updates) =>
      mutateActive((p) => ({
        ...p,
        foodMiscLogs: p.foodMiscLogs.map((f) => (f.id === id ? { ...f, ...updates } : f)),
      })),
    deleteFoodMiscLog: (id) =>
      mutateActive((p) => ({ ...p, foodMiscLogs: p.foodMiscLogs.filter((f) => f.id !== id) })),

    setLogStatus: (collection, id, status, reviewNote) =>
      mutateActive((p) => ({
        ...p,
        [collection]: (p[collection] as unknown as Array<{ id: string } & Record<string, unknown>>).map(
          (item) => {
            if (item.id !== id) return item;
            const updates: Record<string, unknown> = { status };
            if (reviewNote !== undefined) updates.reviewNote = reviewNote;
            if (status === 'Verified') updates.verifiedBy = currentUser?.name || 'Site Engineer';
            if (status === 'Approved') updates.approvedBy = currentUser?.name || 'Company Admin';
            return { ...item, ...updates };
          }
        ),
      })),

    addProjectDocument: async (meta, file) => {
      if (!activeProject) return;
      const id = makeId('doc');
      const dataUrl = await readFileAsDataUrl(file);
      await saveDocumentBlob(id, dataUrl);
      const docMeta: ProjectDocumentMeta = {
        id,
        category: meta.category,
        title: meta.title || file.name,
        fileName: file.name,
        fileType: file.type || 'application/octet-stream',
        fileSize: file.size,
        uploadedAt: new Date().toISOString(),
        uploadedBy: currentUser?.name || activeProject.supervisorName,
        isSignedStamped: meta.isSignedStamped,
      };
      mutateActive((p) => ({
        ...p,
        documents: [docMeta, ...(p.documents || [])],
      }));
    },

    deleteProjectDocument: async (id) => {
      try {
        await deleteDocumentBlob(id);
      } catch {
        // ignore
      }
      mutateActive((p) => ({
        ...p,
        documents: (p.documents || []).filter((d) => d.id !== id),
      }));
    },
  };

  return <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>;
}

export function useProjects() {
  const ctx = useContext(ProjectContext);
  if (!ctx) throw new Error('useProjects must be used within ProjectProvider');
  return ctx;
}
