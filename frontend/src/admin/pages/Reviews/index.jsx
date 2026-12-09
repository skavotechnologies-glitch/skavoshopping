import React, { useState, useEffect } from 'react';
import { adminReviewApi } from '../../services/api';
import { formatDate } from '../../utils/formatters';
import { adminToast } from '../../store/useAdminToastStore';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import { MessageSquare, Star, CheckCircle2, XCircle, Trash2 } from 'lucide-react';

export default function ReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState({ open: false, review: null });

  useEffect(() => {
    loadReviews();
  }, []);

  const loadReviews = async () => {
    setLoading(true);
    try {
      const data = await adminReviewApi.getReviews();
      const list = Array.isArray(data) ? data : (Array.isArray(data?.content) ? data.content : []);
      setReviews(list);
    } catch (e) {
      adminToast.error('Failed to load reviews');
    } finally {
      setLoading(false);
    }
  };

  const handleModerate = async (reviewId, newStatus) => {
    try {
      await adminReviewApi.updateStatus(reviewId, newStatus);
      setReviews(reviews.map((r) => (r.id === reviewId ? { ...r, status: newStatus } : r)));
      adminToast.success(`Review ${newStatus.toLowerCase()} successfully`);
    } catch (e) {
      adminToast.error('Failed to update review status');
    }
  };

  const handleDelete = async () => {
    const r = deleteModal.review;
    if (!r) return;
    try {
      await adminReviewApi.deleteReview(r.id);
      setReviews(reviews.filter((rev) => rev.id !== r.id));
      adminToast.success('Review permanently removed');
      setDeleteModal({ open: false, review: null });
    } catch (e) {
      adminToast.error('Failed to delete review');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Customer Review Moderation
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Review customer product feedback against our content guidelines before public display.
          </p>
        </div>
      </div>

      <div className="admin-card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px]">
              <tr>
                <th className="p-4">Product</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Rating</th>
                <th className="p-4">Review Content</th>
                <th className="p-4">Date</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Moderation Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reviews.map((rev) => (
                <tr key={rev.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4 font-bold text-slate-900 max-w-[180px] truncate">
                    {rev.productTitle}
                  </td>
                  <td className="p-4 font-medium text-slate-700">
                    {rev.userName}
                  </td>
                  <td className="p-4">
                    <span className="flex items-center gap-1 font-bold text-amber-500">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {rev.rating}.0
                    </span>
                  </td>
                  <td className="p-4 max-w-sm">
                    <strong className="text-slate-900 block truncate">"{rev.title}"</strong>
                    <p className="text-slate-500 line-clamp-2 mt-0.5">{rev.comment}</p>
                  </td>
                  <td className="p-4 text-slate-500">{formatDate(rev.date)}</td>
                  <td className="p-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        rev.status === 'APPROVED'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : rev.status === 'REJECTED'
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {rev.status || 'APPROVED'}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {rev.status !== 'APPROVED' && (
                        <button
                          onClick={() => handleModerate(rev.id, 'APPROVED')}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-semibold text-emerald-600 hover:bg-emerald-50"
                        >
                          Approve
                        </button>
                      )}
                      {rev.status !== 'REJECTED' && (
                        <button
                          onClick={() => handleModerate(rev.id, 'REJECTED')}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-semibold text-rose-600 hover:bg-rose-50"
                        >
                          Reject
                        </button>
                      )}
                      <button
                        onClick={() => setDeleteModal({ open: true, review: rev })}
                        className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmationModal
        isOpen={deleteModal.open}
        title="Delete Customer Review?"
        message="Are you sure you want to permanently purge this review from the database?"
        confirmText="Delete Review"
        isDanger
        onConfirm={handleDelete}
        onCancel={() => setDeleteModal({ open: false, review: null })}
      />
    </div>
  );
}

