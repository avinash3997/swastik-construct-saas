'use client';

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Company, User, UserRole } from '@/types/construction';

const COMPANIES_KEY = 'swastik_saas_companies_v2';
const USERS_KEY = 'swastik_saas_users_v2';
const SESSION_KEY = 'swastik_saas_session_v2';

export async function hashPassword(password: string): Promise<string> {
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const buf = await window.crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(password)
    );
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return btoa(password);
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function generateJoinCode(companyName: string): string {
  const clean = companyName.replace(/[^A-Za-z]/g, '').toUpperCase().slice(0, 3) || 'CMP';
  const num = Math.floor(1000 + Math.random() * 9000);
  return `${clean}-${num}`;
}

interface AuthContextValue {
  hydrated: boolean;
  companies: Company[];
  users: User[];
  currentUser: User | null;
  currentCompany: Company | null;
  companyStaff: User[];
  adminExists: boolean;
  registerCompany: (input: {
    companyName: string;
    registrationNo: string;
    address: string;
    adminName: string;
    email: string;
    phone: string;
    password: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  registerStaff: (input: {
    joinCode: string;
    name: string;
    email: string;
    phone: string;
    role: 'supervisor' | 'engineer';
    password: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  createStaffByCompany: (input: {
    name: string;
    email: string;
    phone: string;
    role: 'supervisor' | 'engineer';
    password: string;
  }) => Promise<{ ok: boolean; error?: string; user?: User }>;
  setupPlatformAdmin: (input: {
    name: string;
    email: string;
    phone?: string;
    password: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  createUserByAdmin: (input: {
    companyId: string;
    name: string;
    email: string;
    phone: string;
    role: UserRole;
    password: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  updateUserByAdmin: (userId: string, updates: Partial<Pick<User, 'name' | 'phone' | 'role' | 'status' | 'companyId'>>) => void;
  deleteUserByAdmin: (userId: string) => void;
  deleteCompanyByAdmin: (companyId: string) => void;
  importAuthSnapshot: (data: { companies: Company[]; users: User[] }) => void;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string; role?: UserRole }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [sessionUserId, setSessionUserId] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const cRaw = localStorage.getItem(COMPANIES_KEY);
      const uRaw = localStorage.getItem(USERS_KEY);
      const sRaw = localStorage.getItem(SESSION_KEY);
      if (cRaw) setCompanies(JSON.parse(cRaw));
      if (uRaw) setUsers(JSON.parse(uRaw));
      if (sRaw) setSessionUserId(sRaw);
    } catch {
      // ignore
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(COMPANIES_KEY, JSON.stringify(companies));
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
      if (sessionUserId) localStorage.setItem(SESSION_KEY, sessionUserId);
      else localStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore
    }
  }, [companies, users, sessionUserId, hydrated]);

  const currentUser = useMemo(
    () => users.find((u) => u.id === sessionUserId) || null,
    [users, sessionUserId]
  );

  const currentCompany = useMemo(
    () => (currentUser ? companies.find((c) => c.id === currentUser.companyId) || null : null),
    [companies, currentUser]
  );

  const companyStaff = useMemo(
    () =>
      currentCompany
        ? users.filter(
            (u) =>
              u.companyId === currentCompany.id &&
              (u.role === 'supervisor' || u.role === 'engineer')
          )
        : [],
    [users, currentCompany]
  );

  const adminExists = useMemo(() => users.some((u) => u.role === 'admin'), [users]);

  const registerCompany: AuthContextValue['registerCompany'] = async (input) => {
    const emailNorm = input.email.trim().toLowerCase();
    if (users.some((u) => u.email.toLowerCase() === emailNorm)) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const company: Company = {
      id: makeId('comp'),
      name: input.companyName.trim(),
      registrationNo: input.registrationNo.trim(),
      address: input.address.trim(),
      joinCode: generateJoinCode(input.companyName),
      createdAt: new Date().toISOString(),
    };
    const passwordHash = await hashPassword(input.password);
    const adminUser: User = {
      id: makeId('usr'),
      companyId: company.id,
      name: input.adminName.trim(),
      email: emailNorm,
      phone: input.phone.trim(),
      role: 'company',
      status: 'active',
      passwordHash,
      createdAt: new Date().toISOString(),
    };
    setCompanies((prev) => [...prev, company]);
    setUsers((prev) => [...prev, adminUser]);
    setSessionUserId(adminUser.id);
    return { ok: true };
  };

  const registerStaff: AuthContextValue['registerStaff'] = async (input) => {
    const codeNorm = input.joinCode.trim().toUpperCase();
    const company = companies.find((c) => c.joinCode.toUpperCase() === codeNorm);
    if (!company) {
      return {
        ok: false,
        error: 'Invalid Company Join Code. Ask your Construction Company Admin for their code.',
      };
    }
    const emailNorm = input.email.trim().toLowerCase();
    if (users.some((u) => u.email.toLowerCase() === emailNorm)) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const passwordHash = await hashPassword(input.password);
    const staffUser: User = {
      id: makeId('usr'),
      companyId: company.id,
      name: input.name.trim(),
      email: emailNorm,
      phone: input.phone.trim(),
      role: input.role,
      status: 'active',
      passwordHash,
      createdAt: new Date().toISOString(),
    };
    setUsers((prev) => [...prev, staffUser]);
    setSessionUserId(staffUser.id);
    return { ok: true };
  };

  const createStaffByCompany: AuthContextValue['createStaffByCompany'] = async (input) => {
    if (!currentCompany || currentUser?.role !== 'company') {
      return { ok: false, error: 'Only a Company Admin can add staff directly.' };
    }
    const emailNorm = input.email.trim().toLowerCase();
    if (users.some((u) => u.email.toLowerCase() === emailNorm)) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const passwordHash = await hashPassword(input.password);
    const staffUser: User = {
      id: makeId('usr'),
      companyId: currentCompany.id,
      name: input.name.trim(),
      email: emailNorm,
      phone: input.phone.trim(),
      role: input.role,
      status: 'active',
      passwordHash,
      createdAt: new Date().toISOString(),
    };
    setUsers((prev) => [...prev, staffUser]);
    return { ok: true, user: staffUser };
  };

  const setupPlatformAdmin: AuthContextValue['setupPlatformAdmin'] = async (input) => {
    if (adminExists) {
      return { ok: false, error: 'A Platform Super Admin is already configured. Please sign in.' };
    }
    const emailNorm = input.email.trim().toLowerCase();
    if (users.some((u) => u.email.toLowerCase() === emailNorm)) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const passwordHash = await hashPassword(input.password);
    const platformAdmin: User = {
      id: makeId('adm'),
      companyId: 'PLATFORM_ADMIN',
      name: input.name.trim() || 'Platform Admin',
      email: emailNorm,
      phone: (input.phone || '').trim(),
      role: 'admin',
      status: 'active',
      passwordHash,
      createdAt: new Date().toISOString(),
    };
    setUsers((prev) => [...prev, platformAdmin]);
    setSessionUserId(platformAdmin.id);
    return { ok: true };
  };

  const createUserByAdmin: AuthContextValue['createUserByAdmin'] = async (input) => {
    const emailNorm = input.email.trim().toLowerCase();
    if (users.some((u) => u.email.toLowerCase() === emailNorm)) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const passwordHash = await hashPassword(input.password);
    const newUser: User = {
      id: makeId('usr'),
      companyId: input.role === 'admin' ? 'PLATFORM_ADMIN' : input.companyId,
      name: input.name.trim(),
      email: emailNorm,
      phone: input.phone.trim(),
      role: input.role,
      status: 'active',
      passwordHash,
      createdAt: new Date().toISOString(),
    };
    setUsers((prev) => [...prev, newUser]);
    return { ok: true };
  };

  const updateUserByAdmin: AuthContextValue['updateUserByAdmin'] = (userId, updates) => {
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, ...updates } : u)));
  };

  const deleteUserByAdmin: AuthContextValue['deleteUserByAdmin'] = (userId) => {
    if (userId === sessionUserId) return;
    setUsers((prev) => prev.filter((u) => u.id !== userId));
  };

  const deleteCompanyByAdmin: AuthContextValue['deleteCompanyByAdmin'] = (companyId) => {
    setCompanies((prev) => prev.filter((c) => c.id !== companyId));
    setUsers((prev) => prev.filter((u) => u.companyId !== companyId));
  };

  const importAuthSnapshot: AuthContextValue['importAuthSnapshot'] = (data) => {
    if (Array.isArray(data.companies)) setCompanies(data.companies);
    if (Array.isArray(data.users)) setUsers(data.users);
  };

  const login: AuthContextValue['login'] = async (email, password) => {
    const emailNorm = email.trim().toLowerCase();
    const user = users.find((u) => u.email.toLowerCase() === emailNorm);
    if (!user) {
      return { ok: false, error: 'No account found for this email.' };
    }
    if (user.status === 'suspended') {
      return { ok: false, error: 'This account has been suspended by the Platform Administrator.' };
    }
    const hash = await hashPassword(password);
    if (user.passwordHash !== hash) {
      return { ok: false, error: 'Incorrect password.' };
    }
    setSessionUserId(user.id);
    return { ok: true, role: user.role };
  };

  const logout = () => {
    setSessionUserId(null);
  };

  return (
    <AuthContext.Provider
      value={{
        hydrated,
        companies,
        users,
        currentUser,
        currentCompany,
        companyStaff,
        adminExists,
        registerCompany,
        registerStaff,
        createStaffByCompany,
        setupPlatformAdmin,
        createUserByAdmin,
        updateUserByAdmin,
        deleteUserByAdmin,
        deleteCompanyByAdmin,
        importAuthSnapshot,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
