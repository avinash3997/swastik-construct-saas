'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Building2, HardHat, Lock, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { BrandLogo } from '@/components/BrandLogo';

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = await login(email, password);
    setLoading(false);
    if (!res.ok) {
      setError(res.error || 'Login failed');
      return;
    }
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] flex flex-col justify-between">
      <header className="border-b border-stone-200 bg-white/90 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/">
            <BrandLogo subtitle="Construction ERP & Site Control" />
          </Link>
          <Link
            href="/register"
            className="text-xs font-semibold text-amber-700 hover:text-amber-800 px-3.5 py-2 rounded-xl border border-amber-200 bg-amber-50/60"
          >
            Create Account
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-4xl grid md:grid-cols-12 bg-white rounded-3xl border border-stone-200 shadow-xl overflow-hidden">
          {/* Left Classic Editorial Panel */}
          <div className="md:col-span-5 bg-slate-900 text-white p-8 flex flex-col justify-between">
            <div className="space-y-4">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-amber-400">
                <ShieldCheck className="w-4 h-4" />
                Multi-Company SaaS
              </span>
              <h1 className="text-2xl font-bold leading-snug">
                Sign in to your Construction Workspace
              </h1>
              <p className="text-xs text-slate-300 leading-relaxed">
                Role-based access across your entire organization—from daily site logs to engineering verification and head office approval.
              </p>
            </div>

            <div className="space-y-3 pt-8 border-t border-slate-800 text-xs">
              <div className="flex items-start gap-2.5">
                <HardHat className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-white">Site Supervisor</div>
                  <div className="text-slate-400">Daily BOQ work, MB, labor, material &amp; camp entry</div>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-white">Site Engineer</div>
                  <div className="text-slate-400">Technical verification &amp; quantity audit</div>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Building2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-white">Company Head Office</div>
                  <div className="text-slate-400">Assign staff, approve logs &amp; export reports</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Form */}
          <div className="md:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-slate-900">Welcome Back</h2>
              <p className="text-xs text-slate-500 mt-1">
                Enter your registered company or site staff credentials.
              </p>
            </div>

            {error && (
              <div className="mb-4 px-4 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-600"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>{loading ? 'Signing in...' : 'Sign In to Workspace'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-stone-200 text-xs text-slate-600 flex flex-wrap items-center justify-between gap-2">
              <span>New construction company or site staff?</span>
              <Link href="/register" className="font-bold text-amber-700 hover:text-amber-800">
                Register here →
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
