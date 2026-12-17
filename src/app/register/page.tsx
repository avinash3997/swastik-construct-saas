'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowRight, Building2, CheckCircle2, HardHat, KeyRound, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { BrandLogo } from '@/components/BrandLogo';
import { UserRole } from '@/types/construction';

function RegisterFormContent() {
  const searchParams = useSearchParams();
  const initialMode = searchParams.get('type') === 'staff' ? 'staff' : 'company';
  const [mode, setMode] = useState<'company' | 'staff'>(initialMode);
  const { registerCompany, registerStaff } = useAuth();
  const router = useRouter();

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Company form state
  const [companyName, setCompanyName] = useState('');
  const [registrationNo, setRegistrationNo] = useState('');
  const [address, setAddress] = useState('');
  const [adminName, setAdminName] = useState('');
  const [compEmail, setCompEmail] = useState('');
  const [compPhone, setCompPhone] = useState('');
  const [compPassword, setCompPassword] = useState('');

  // Staff form state
  const [joinCode, setJoinCode] = useState('');
  const [staffName, setStaffName] = useState('');
  const [staffRole, setStaffRole] = useState<'supervisor' | 'engineer'>('supervisor');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffPhone, setStaffPhone] = useState('');
  const [staffPassword, setStaffPassword] = useState('');

  const handleCompanySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = await registerCompany({
      companyName,
      registrationNo,
      address,
      adminName,
      email: compEmail,
      phone: compPhone,
      password: compPassword,
    });
    setLoading(false);
    if (!res.ok) {
      setError(res.error || 'Registration failed');
      return;
    }
    router.push('/dashboard');
  };

  const handleStaffSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = await registerStaff({
      joinCode,
      name: staffName,
      email: staffEmail,
      phone: staffPhone,
      role: staffRole,
      password: staffPassword,
    });
    setLoading(false);
    if (!res.ok) {
      setError(res.error || 'Registration failed');
      return;
    }
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
          <Link href="/" className="min-w-0">
            <BrandLogo size="sm" subtitle="Construction ERP & Cost Control" />
          </Link>
          <Link
            href="/login"
            className="text-xs font-semibold text-slate-700 hover:text-blue-700 px-3.5 py-2 rounded-xl border border-slate-200 bg-white shrink-0"
          >
            Sign In
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-2xl bg-white rounded-3xl border border-stone-200 shadow-xl overflow-hidden">
          {/* Mode Switcher */}
          <div className="grid grid-cols-2 border-b border-stone-200 bg-stone-50">
            <button
              type="button"
              onClick={() => {
                setMode('company');
                setError('');
              }}
              className={`py-4 px-4 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 border-b-2 transition-colors cursor-pointer ${
                mode === 'company'
                  ? 'border-amber-600 bg-white text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Building2 className="w-4 h-4 text-amber-600" />
              <span>Register Construction Company</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('staff');
                setError('');
              }}
              className={`py-4 px-4 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 border-b-2 transition-colors cursor-pointer ${
                mode === 'staff'
                  ? 'border-amber-600 bg-white text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <HardHat className="w-4 h-4 text-amber-600" />
              <span>Register Supervisor / Engineer</span>
            </button>
          </div>

          <div className="p-6 sm:p-8">
            {error && (
              <div className="mb-5 px-4 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                {error}
              </div>
            )}

            {mode === 'company' ? (
              <form onSubmit={handleCompanySubmit} className="space-y-4">
                <div className="mb-2">
                  <h1 className="text-lg font-bold text-slate-900">Create Company Tenant Workspace</h1>
                  <p className="text-xs text-slate-500">
                    Your company gets an isolated project &amp; BOQ database, a unique Staff Join Code, and final Approval authority.
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-3.5 text-xs">
                  <div className="sm:col-span-2">
                    <label className="block font-semibold text-slate-700 mb-1">Construction Company Name *</label>
                    <input
                      required
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="e.g., Swastik Nirman Sewa Pvt. Ltd."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-600"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Reg / PAN Number</label>
                    <input
                      value={registrationNo}
                      onChange={(e) => setRegistrationNo(e.target.value)}
                      placeholder="PAN-601234567"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-600"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Head Office Address</label>
                    <input
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Butwal / Kathmandu"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-600"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Director / Admin Full Name *</label>
                    <input
                      required
                      value={adminName}
                      onChange={(e) => setAdminName(e.target.value)}
                      placeholder="Full Name"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-600"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Phone Number</label>
                    <input
                      value={compPhone}
                      onChange={(e) => setCompPhone(e.target.value)}
                      placeholder="98XXXXXXXX"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-600"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Admin Email *</label>
                    <input
                      type="email"
                      required
                      value={compEmail}
                      onChange={(e) => setCompEmail(e.target.value)}
                      placeholder="director@company.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-600"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Password *</label>
                    <input
                      type="password"
                      required
                      minLength={4}
                      value={compPassword}
                      onChange={(e) => setCompPassword(e.target.value)}
                      placeholder="Min 4 characters"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-600"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>{loading ? 'Creating Company...' : 'Create Company Workspace'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <form onSubmit={handleStaffSubmit} className="space-y-4">
                <div className="mb-2">
                  <h1 className="text-lg font-bold text-slate-900">Join Your Construction Company</h1>
                  <p className="text-xs text-slate-500">
                    Enter the Company Join Code provided by your Head Office to register as a Site Supervisor or Site Engineer.
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-3.5 text-xs">
                  <div className="sm:col-span-2">
                    <label className="block font-semibold text-slate-700 mb-1">Company Join Code *</label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-amber-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        required
                        value={joinCode}
                        onChange={(e) => setJoinCode(e.target.value)}
                        placeholder="e.g., SWA-4821"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-stone-300 font-mono uppercase text-sm focus:outline-none focus:ring-2 focus:ring-amber-600"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block font-semibold text-slate-700 mb-1.5">Select Your Role *</label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setStaffRole('supervisor')}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          staffRole === 'supervisor'
                            ? 'border-amber-600 bg-amber-50/70'
                            : 'border-stone-200 hover:border-stone-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900">Site Supervisor</span>
                          {staffRole === 'supervisor' && <CheckCircle2 className="w-4 h-4 text-amber-600" />}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">Role: Site Data Entry</div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setStaffRole('engineer')}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          staffRole === 'engineer'
                            ? 'border-sky-600 bg-sky-50/70'
                            : 'border-stone-200 hover:border-stone-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900">Site Engineer</span>
                          {staffRole === 'engineer' && <ShieldCheck className="w-4 h-4 text-sky-600" />}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">Role: Verify Entries</div>
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Full Name *</label>
                    <input
                      required
                      value={staffName}
                      onChange={(e) => setStaffName(e.target.value)}
                      placeholder="Full Name"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-600"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Phone Number</label>
                    <input
                      value={staffPhone}
                      onChange={(e) => setStaffPhone(e.target.value)}
                      placeholder="98XXXXXXXX"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-600"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Email Address *</label>
                    <input
                      type="email"
                      required
                      value={staffEmail}
                      onChange={(e) => setStaffEmail(e.target.value)}
                      placeholder="staff@company.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-600"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Password *</label>
                    <input
                      type="password"
                      required
                      minLength={4}
                      value={staffPassword}
                      onChange={(e) => setStaffPassword(e.target.value)}
                      placeholder="Min 4 characters"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-600"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>{loading ? 'Registering...' : 'Register & Enter Workspace'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}

            <div className="mt-6 pt-5 border-t border-stone-200 text-xs text-slate-600 flex items-center justify-between">
              <span>Already have an account?</span>
              <Link href="/login" className="font-bold text-slate-900 hover:underline">
                Sign In →
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#FAF9F6] text-sm text-slate-500">
          Loading Registration...
        </div>
      }
    >
      <RegisterFormContent />
    </Suspense>
  );
}
