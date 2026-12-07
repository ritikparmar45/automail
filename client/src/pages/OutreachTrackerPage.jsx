import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Edit3, Mail, Search, Trash2, X } from 'lucide-react';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import ConfirmDialog from '../components/ConfirmDialog';
import { OutreachStatusBadge } from '../components/Badges';
import { formatDate, getErrorMessage, OUTREACH_STATUSES } from '../utils/formatters';

export default function OutreachTrackerPage() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');

  const [editingRecord, setEditingRecord] = useState(null);
  const [editForm, setEditForm] = useState({
    subject: '',
    emailBody: '',
    status: 'Draft',
    notes: '',
  });
  const [savingEdit, setSavingEdit] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchOutreach = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (search.trim()) params.search = search.trim();
      const res = await api.get('/outreach', { params });
      setRecords(res.data.outreach || []);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load outreach records'));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    fetchOutreach();
  }, [fetchOutreach]);

  const handleQuickStatusChange = async (id, newStatus) => {
    try {
      const res = await api.put(`/outreach/${id}`, { status: newStatus });
      setRecords((prev) =>
        prev.map((item) => (item._id === id ? res.data.outreach : item))
      );
      toast.success(`Status updated to ${newStatus}`);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to update status'));
    }
  };

  const openEditModal = (record) => {
    setEditingRecord(record);
    setEditForm({
      subject: record.subject || '',
      emailBody: record.emailBody || '',
      status: record.status || 'Draft',
      notes: record.notes || '',
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingRecord) return;
    setSavingEdit(true);
    try {
      const res = await api.put(`/outreach/${editingRecord._id}`, editForm);
      setRecords((prev) =>
        prev.map((item) => (item._id === editingRecord._id ? res.data.outreach : item))
      );
      toast.success('Outreach record updated');
      setEditingRecord(null);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to update record'));
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/outreach/${deleteTarget._id}`);
      setRecords((prev) => prev.filter((item) => item._id !== deleteTarget._id));
      toast.success('Outreach record deleted');
      setDeleteTarget(null);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to delete record'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Email Tracker</h1>
          <p className="mt-1 text-sm text-slate-500">
            Track drafts, test emails, notes, and manual outreach statuses across startup founders.
          </p>
        </div>
        <Link
          to="/campaigns"
          className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          New Email Draft
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by founder, company, or subject..."
            className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none sm:w-52"
        >
          <option value="">All Statuses</option>
          {OUTREACH_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading outreach records..." />
      ) : records.length === 0 ? (
        <EmptyState
          icon={Mail}
          title="No outreach records found"
          description="Draft an email in My Campaigns or adjust your status/search filters."
          action={
            <Link
              to="/campaigns"
              className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Go to My Campaigns
            </Link>
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Founder & Company</th>
                <th className="px-4 py-3">Subject & Notes</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Source</th>
                <th className="px-4 py-3">Updated / Sent</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {records.map((item) => (
                <tr key={item._id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    {item.founderId ? (
                      <Link
                        to={`/founders/${item.founderId._id}`}
                        className="font-semibold text-slate-900 hover:text-blue-600"
                      >
                        {item.founderId.fullName}
                      </Link>
                    ) : (
                      <span className="font-semibold text-slate-900">Founder</span>
                    )}
                    <p className="text-xs text-slate-500">
                      {item.founderId?.company || 'Startup'}
                    </p>
                  </td>

                  <td className="max-w-xs px-4 py-3">
                    <p className="truncate font-medium text-slate-800">{item.subject}</p>
                    {item.notes && (
                      <p className="mt-0.5 truncate text-xs text-slate-500">Note: {item.notes}</p>
                    )}
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex flex-col items-start gap-1.5">
                      <OutreachStatusBadge status={item.status} />
                      <select
                        value={item.status}
                        onChange={(e) => handleQuickStatusChange(item._id, e.target.value)}
                        className="rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700"
                      >
                        {OUTREACH_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>

                  <td className="px-4 py-3 text-xs capitalize text-slate-600">
                    {item.generationMethod || 'manual'}
                  </td>

                  <td className="px-4 py-3 text-xs text-slate-500">
                    <p>Updated: {formatDate(item.updatedAt)}</p>
                    {item.sentAt && <p className="text-sky-700">Sent: {formatDate(item.sentAt)}</p>}
                  </td>

                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                        title="View / Edit"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        className="rounded-lg border border-slate-200 p-1.5 text-red-600 hover:bg-red-50"
                        title="Delete"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* View/Edit Modal */}
      {editingRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">
                  Edit Outreach — {editingRecord.founderId?.fullName}
                </h3>
                <p className="text-xs text-slate-500">{editingRecord.founderId?.company}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditingRecord(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Subject</label>
                <input
                  type="text"
                  required
                  value={editForm.subject}
                  onChange={(e) => setEditForm({ ...editForm, subject: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Email Body</label>
                <textarea
                  rows={8}
                  required
                  value={editForm.emailBody}
                  onChange={(e) => setEditForm({ ...editForm, emailBody: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Status</label>
                  <select
                    value={editForm.status}
                    onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  >
                    {OUTREACH_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Notes</label>
                  <input
                    type="text"
                    value={editForm.notes}
                    onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                    placeholder="Follow-up reminder or context..."
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingRecord(null)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {savingEdit ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete outreach record?"
        description={`Remove "${deleteTarget?.subject}" from your Email Tracker? This action cannot be undone.`}
        confirmLabel="Delete Record"
        variant="danger"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
