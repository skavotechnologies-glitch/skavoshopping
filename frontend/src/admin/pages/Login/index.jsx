import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAdminAuthStore } from '../../store/useAdminAuthStore';
import { Crown, Eye, EyeOff, Lock, Mail, ShieldAlert, ShieldCheck } from 'lucide-react';

const adminLoginSchema = z.object({
  email: z.string().email('Please enter a valid administrator email'),
  password: z.string().min(6, 'Password is required'),
});

export default function AdminLoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/admin/dashboard';

  const { login, isLoading, error } = useAdminAuthStore();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: {
      email: 'admin@technova.com',
      password: 'Admin@2026!',
    },
  });

  const onSubmit = async (data) => {
    const res = await login(data.email, data.password);
    if (res.success) {
      navigate(from, { replace: true });
    }
  };

  return (
    <div className="admin-shell min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-10 shadow-2xl space-y-6 text-white">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-stone-900 to-amber-900/60 flex items-center justify-center mx-auto text-amber-400 shadow-lg border border-amber-500/20">
            <Crown className="w-6 h-6 fill-amber-400 text-amber-400" />
          </div>
          <h1 className="text-xl sm:text-2xl font-serif font-black tracking-wider text-white uppercase">
            AURELIUS <span className="text-amber-400 font-sans font-light text-base tracking-widest">SARTORIAL</span>
          </h1>
          <p className="text-xs text-stone-400">
            Atelier Operations & Inventory Management Console
          </p>
        </div>

        {/* Security Notice */}
        <div className="p-3.5 rounded-2xl bg-blue-950/60 border border-blue-800/60 text-xs text-slate-300 space-y-1">
          <div className="flex items-center gap-2 font-bold text-cyan-300">
            <ShieldCheck className="w-4 h-4" />
            <span>Authorized Operations Access Only</span>
          </div>
          <p className="text-[11px] text-slate-400">
            Admin accounts are provisioned via Spring Boot security seed. Public registration is restricted.
          </p>
          <div className="pt-1 text-[11px] font-mono text-cyan-400">
            Demo: admin@technova.com / Admin@2026!
          </div>
        </div>

        {error && (
          <div className="p-3.5 rounded-2xl bg-rose-950/80 border border-rose-800 text-xs text-rose-300 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-1.5">
              Admin Email
            </label>
            <div className="relative">
              <input
                type="email"
                {...register('email')}
                placeholder="admin@technova.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800/90 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 pl-10"
              />
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            </div>
            {errors.email && (
              <p className="text-[11px] text-rose-400 font-medium mt-1">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-1.5">
              Master Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                {...register('password')}
                placeholder="••••••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800/90 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 pl-10 pr-10"
              />
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="p-1 text-slate-400 hover:text-white absolute right-3 top-1/2 -translate-y-1/2"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && (
              <p className="text-[11px] text-rose-400 font-medium mt-1">{errors.password.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm transition-all shadow-lg shadow-blue-600/30 active:scale-95 disabled:opacity-50"
          >
            {isLoading ? 'Verifying Credentials...' : 'Authenticate & Enter Console'}
          </button>
        </form>

        <p className="text-center text-[11px] text-slate-500">
          TLS 1.3 / AES-256 Encrypted Session. IP logged for security.
        </p>
      </div>
    </div>
  );
}

