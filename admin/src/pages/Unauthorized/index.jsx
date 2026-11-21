import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, LogIn } from 'lucide-react';

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 text-center">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl space-y-6 text-white">
        <div className="w-16 h-16 rounded-2xl bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <h1 className="text-xl font-bold text-white">403 — Unauthorized Access</h1>
          <p className="text-xs text-slate-400 leading-relaxed">
            Your current account does not have sufficient role privileges (<code className="text-cyan-400 font-mono">ROLE_ADMIN</code>) to inspect or modify retail operations data.
          </p>
        </div>

        <div className="pt-2 flex flex-col gap-2">
          <Link
            to="/admin/login"
            className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center justify-center gap-2"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign In with Admin Account</span>
          </Link>
          <a
            href="http://localhost:3000"
            className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs"
          >
            Return to Customer Storefront
          </a>
        </div>
      </div>
    </div>
  );
}

