import React from 'react';
import { useRouteError, Link } from 'react-router-dom';
import { ShieldAlert, RefreshCw, LayoutDashboard } from 'lucide-react';

export default function AdminErrorBoundary() {
  const error = useRouteError();
  console.error('[TECHNOVA Admin Route Error]', error);

  return (
    <div className="admin-shell min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl text-center space-y-6 text-white">
        <div className="w-14 h-14 rounded-2xl bg-rose-950 text-rose-400 border border-rose-800 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <h2 className="text-xl font-bold text-white">
            Console Encountered an Error
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            {error?.message || 'A runtime rendering exception occurred in this admin panel module.'}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            onClick={() => window.location.reload()}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Reload Console</span>
          </button>

          <Link
            to="/admin/dashboard"
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-black shadow-lg shadow-cyan-500/20 transition-all flex items-center justify-center gap-2"
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Dashboard</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

