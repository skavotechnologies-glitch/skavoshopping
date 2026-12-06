import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuthStore } from '../../store/useAuthStore';
import { Crown, Eye, EyeOff, Lock, Mail, ArrowRight, UserCheck, ShieldCheck } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');

  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const { login, isLoading, error } = useAuthStore();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: 'customer@technova.com', // Pre-filled demo user for effortless testing
      password: 'password123',
    },
  });

  const onSubmit = async (data) => {
    const result = await login(data.email, data.password);
    if (result.success) {
      navigate(from, { replace: true });
    }
  };

  const handleGuestContinue = () => {
    navigate(from || '/shop');
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    if (forgotEmail && forgotEmail.includes('@')) {
      setForgotSent(true);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl p-8 sm:p-10 border-2 border-yellow-300 shadow-2xl space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-2 mb-2">
            <div className="w-10 h-10 rounded-xl bg-yellow-400 flex items-center justify-center text-black shadow-md">
              <Crown className="w-5 h-5 fill-black text-black" />
            </div>
            <span className="text-2xl font-serif font-black tracking-wider text-zinc-950 uppercase">
              AURELIUS <span className="text-yellow-600 font-sans font-semibold text-base tracking-widest">SARTORIAL</span>
            </span>
          </Link>
          <h2 className="text-xl font-serif font-bold text-zinc-950">Welcome to the Atelier</h2>
          <p className="text-xs text-zinc-500">
            Sign in to manage bespoke fittings, track deliveries, and write product reviews.
          </p>
        </div>

        {/* Demo Credentials Alert */}
        <div className="p-3 rounded-2xl bg-yellow-50 border border-yellow-300 text-xs text-zinc-800 space-y-0.5">
          <p className="font-bold flex items-center gap-1.5 text-zinc-950">
            <UserCheck className="w-4 h-4 text-yellow-600" />
            Quick Demo Login Loaded
          </p>
          <p className="text-zinc-700">Email: <span className="font-mono font-semibold text-zinc-950">customer@technova.com</span> | Password: <span className="font-mono font-semibold text-zinc-950">password123</span></p>
        </div>

        {error && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
            {error}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-zinc-800 block mb-1.5 uppercase tracking-wider">
              Email Address
            </label>
            <div className="relative">
              <input
                type="email"
                {...register('email')}
                placeholder="name@example.com"
                className="input-field pl-10"
              />
              <Mail className="w-4 h-4 text-yellow-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
            </div>
            {errors.email && (
              <p className="text-[11px] text-rose-500 font-medium mt-1">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-zinc-800 uppercase tracking-wider">
                Password
              </label>
              <button
                type="button"
                onClick={() => setForgotModalOpen(true)}
                className="text-xs font-semibold text-yellow-700 hover:underline"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                {...register('password')}
                placeholder="••••••••"
                className="input-field pl-10 pr-10"
              />
              <Lock className="w-4 h-4 text-yellow-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="p-1 text-zinc-400 hover:text-zinc-900 absolute right-3 top-1/2 -translate-y-1/2"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && (
              <p className="text-[11px] text-rose-500 font-medium mt-1">
                {errors.password.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 rounded-xl text-sm font-black text-yellow-400 bg-zinc-950 hover:bg-zinc-800 shadow-lg transition-all"
          >
            {isLoading ? 'Authenticating...' : 'Sign In to Account'}
          </button>
        </form>

        {/* Divider */}
        <div className="relative flex items-center justify-center">
          <div className="border-t border-yellow-200 w-full" />
          <span className="bg-white px-3 text-[11px] font-semibold text-zinc-400 uppercase tracking-wider relative">
            Or
          </span>
        </div>

        {/* Continue as Guest Button */}
        <button
          type="button"
          onClick={handleGuestContinue}
          className="w-full btn-primary py-2.5 text-xs font-bold"
        >
          <span>Continue as Guest</span>
          <ArrowRight className="w-3.5 h-3.5 ml-1" />
        </button>

        {/* Register link */}
        <p className="text-center text-xs text-zinc-600">
          Don&apos;t have an account?{' '}
          <Link
            to="/register"
            state={{ from: location.state?.from }}
            className="font-bold text-yellow-700 hover:underline"
          >
            Create an account
          </Link>
        </p>
      </div>

      {/* Forgot Password Modal */}
      {forgotModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl border border-slate-100 space-y-4">
            <h3 className="font-bold text-slate-900 text-lg">Reset Password</h3>
            {forgotSent ? (
              <div className="space-y-4 text-center py-4">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <p className="text-xs text-slate-600">
                  Password reset link dispatched to <strong>{forgotEmail}</strong>. Please check your inbox.
                </p>
                <button
                  onClick={() => { setForgotModalOpen(false); setForgotSent(false); }}
                  className="w-full btn-primary py-2 text-xs"
                >
                  Return to Sign In
                </button>
              </div>
            ) : (
              <form onSubmit={handleForgotSubmit} className="space-y-4">
                <p className="text-xs text-slate-500">
                  Enter your registered email address to receive secure password recovery instructions.
                </p>
                <input
                  type="email"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="name@example.com"
                  required
                  className="input-field"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setForgotModalOpen(false)}
                    className="flex-1 px-4 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="flex-1 btn-primary py-2 text-xs font-semibold">
                    Send Link
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

