import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

export default function KPICard({
  title,
  value,
  subtitle,
  icon: Icon,
  color = 'blue',
  trend = null, // e.g. { value: '+12.5%', isUp: true }
}) {
  const colorMap = {
    blue: 'bg-blue-50 text-blue-600 border-blue-100',
    cyan: 'bg-cyan-50 text-cyan-600 border-cyan-100',
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    amber: 'bg-amber-50 text-amber-600 border-amber-100',
    rose: 'bg-rose-50 text-rose-600 border-rose-100',
    purple: 'bg-purple-50 text-purple-600 border-purple-100',
  };

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-card flex flex-col justify-between hover:border-slate-300 transition-all">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
          {title}
        </span>
        {Icon && (
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center border ${colorMap[color] || colorMap.blue}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      <div className="mt-3">
        <div className="text-2xl font-black text-slate-900 tracking-tight">
          {value}
        </div>

        <div className="mt-1 flex items-center justify-between text-xs">
          {trend ? (
            <span
              className={`flex items-center gap-1 font-semibold ${
                trend.isUp ? 'text-emerald-600' : 'text-rose-600'
              }`}
            >
              {trend.isUp ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
              {trend.value} <span className="text-slate-400 font-normal">vs last month</span>
            </span>
          ) : subtitle ? (
            <span className="text-slate-400">{subtitle}</span>
          ) : null}
        </div>
      </div>
    </div>
  );
}

