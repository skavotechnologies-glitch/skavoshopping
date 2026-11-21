import React from 'react';
import { Link } from 'react-router-dom';
import { PackageOpen, ArrowRight } from 'lucide-react';

export default function EmptyState({
  icon: Icon = PackageOpen,
  title = 'No products found',
  description = 'Try adjusting your search criteria, category filters, or price range.',
  actionText = 'Browse Menswear Collection',
  actionLink = '/shop',
  onAction,
}) {
  return (
    <div className="py-16 px-6 text-center max-w-md mx-auto flex flex-col items-center justify-center">
      <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-3xl flex items-center justify-center mb-6 shadow-sm border border-blue-100">
        <Icon className="w-10 h-10 stroke-[1.5]" />
      </div>
      <h3 className="text-xl font-bold text-slate-900 mb-2">{title}</h3>
      <p className="text-sm text-slate-500 mb-8 leading-relaxed">{description}</p>
      {onAction ? (
        <button onClick={onAction} className="btn-primary">
          <span>{actionText}</span>
          <ArrowRight className="w-4 h-4 ml-1" />
        </button>
      ) : actionLink ? (
        <Link to={actionLink} className="btn-primary">
          <span>{actionText}</span>
          <ArrowRight className="w-4 h-4 ml-1" />
        </Link>
      ) : null}
    </div>
  );
}

