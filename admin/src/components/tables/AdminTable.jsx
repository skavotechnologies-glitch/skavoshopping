import React from 'react';

export default function AdminTable({ headers = [], children, emptyMessage = 'No records found' }) {
  return (
    <div className="admin-card overflow-hidden p-0">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px]">
            <tr>
              {headers.map((h, i) => (
                <th key={i} className={`p-4 ${h.align === 'right' ? 'text-right' : ''}`}>
                  {h.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">{children}</tbody>
        </table>
      </div>
    </div>
  );
}

