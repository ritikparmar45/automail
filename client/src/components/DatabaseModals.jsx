import { useState } from 'react';
import toast from 'react-hot-toast';
import { Upload, X } from 'lucide-react';
import api from '../services/api';
import { getErrorMessage } from '../utils/formatters';

const SAMPLE_CSV = `companyName,website,industry,description,location,companySize,careersPage,sourceUrl,recordType,founderName,designation,linkedinUrl,email,emailVerificationStatus,professionalBackground,skills
"StackForge India (Demo)",https://example.com/stackforge,Developer Tools / SaaS,"Demo CSV row for cloud observability and API tools.",Bengaluru,11-50,,demo://csv-sample,demo,"Kabir Mehta (Demo)",Co-founder & CTO,,,unverified,"Demo CSV entry focused on distributed systems and Node.js.","Node.js,React,TypeScript,Docker,AWS"
"PayLedger Labs (Demo)",https://example.com/payledger,Fintech,"Demo CSV row for automated SMB invoicing.",Mumbai,11-50,,demo://csv-sample,demo,"Neha Rao (Demo)",Founder & CEO,,,unknown,"Demo CSV entry focused on B2B fintech workflows.","Python,React,PostgreSQL,REST API,Fintech"`;

export function AddStartupModal({ open, onClose, onCreated }) {
  const [form, setForm] = useState({
    companyName: '',
    website: '',
    industry: '',
    location: '',
    companySize: '11-50',
    careersPage: '',
    description: '',
    sourceUrl: '',
    recordType: 'verified',
  });
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.post('/startups', form);
      toast.success(res.data.message || 'Startup added');
      onCreated?.(res.data.startup);
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to add startup'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-slate-900">Add Startup</h3>
          <button type="button" onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Company Name *</label>
              <input
                type="text"
                required
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Industry *</label>
              <input
                type="text"
                required
                placeholder="Fintech, SaaS, AI"
                value={form.industry}
                onChange={(e) => setForm({ ...form, industry: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Location</label>
              <input
                type="text"
                placeholder="Bengaluru"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Company Size</label>
              <select
                value={form.companySize}
                onChange={(e) => setForm({ ...form, companySize: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              >
                <option value="1-10">1-10</option>
                <option value="11-50">11-50</option>
                <option value="51-200">51-200</option>
                <option value="201-500">201-500</option>
                <option value="501-1000">501-1000</option>
                <option value="1000+">1000+</option>
                <option value="Unknown">Unknown</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Website</label>
              <input
                type="url"
                placeholder="https://..."
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Careers Page</label>
              <input
                type="url"
                placeholder="https://.../careers"
                value={form.careersPage}
                onChange={(e) => setForm({ ...form, careersPage: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Source URL * <span className="font-normal text-slate-400">(official about page or demo://)</span>
            </label>
            <input
              type="text"
              required
              placeholder="https://company.com/about"
              value={form.sourceUrl}
              onChange={(e) => setForm({ ...form, sourceUrl: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Record Type</label>
            <select
              value={form.recordType}
              onChange={(e) => setForm({ ...form, recordType: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            >
              <option value="verified">Verified Public Source</option>
              <option value="demo">Demo Record</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Startup'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function AddFounderModal({ open, onClose, onCreated }) {
  const [form, setForm] = useState({
    fullName: '',
    designation: 'Founder',
    company: '',
    linkedinUrl: '',
    email: '',
    emailVerificationStatus: 'unknown',
    professionalBackground: '',
    skills: '',
    sourceUrl: '',
    recordType: 'verified',
  });
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.post('/founders', form);
      toast.success(res.data.message || 'Founder added');
      onCreated?.(res.data.founder);
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to add founder'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-slate-900">Add Founder</h3>
          <button type="button" onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Full Name *</label>
              <input
                type="text"
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Designation</label>
              <input
                type="text"
                value={form.designation}
                onChange={(e) => setForm({ ...form, designation: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Company Name *</label>
              <input
                type="text"
                required
                placeholder="Matches startup if already added"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Source URL *</label>
              <input
                type="text"
                required
                placeholder="https://company.com/about"
                value={form.sourceUrl}
                onChange={(e) => setForm({ ...form, sourceUrl: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Email (optional)</label>
              <input
                type="email"
                placeholder="Leave blank if unknown"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Verification Status</label>
              <select
                value={form.emailVerificationStatus}
                onChange={(e) => setForm({ ...form, emailVerificationStatus: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              >
                <option value="unknown">Unknown</option>
                <option value="unverified">Unverified</option>
                <option value="verified">Verified</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">LinkedIn URL</label>
              <input
                type="url"
                placeholder="https://linkedin.com/in/..."
                value={form.linkedinUrl}
                onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Record Type</label>
              <select
                value={form.recordType}
                onChange={(e) => setForm({ ...form, recordType: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              >
                <option value="verified">Verified Public Source</option>
                <option value="demo">Demo Record</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Skills (comma-separated)</label>
            <input
              type="text"
              placeholder="React, Node.js, Fintech, SaaS"
              value={form.skills}
              onChange={(e) => setForm({ ...form, skills: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Professional Background</label>
            <textarea
              rows={3}
              value={form.professionalBackground}
              onChange={(e) => setForm({ ...form, professionalBackground: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Founder'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function CsvImportModal({ open, onClose, onImported }) {
  const [csvText, setCsvText] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [importing, setImporting] = useState(false);

  if (!open) return null;

  const handleImport = async (e) => {
    e.preventDefault();
    if (!selectedFile && !csvText.trim()) {
      toast.error('Upload a CSV file or paste CSV content first');
      return;
    }

    setImporting(true);
    try {
      let res;
      if (selectedFile) {
        const formData = new FormData();
        formData.append('file', selectedFile);
        res = await api.post('/startups/import', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        res = await api.post('/startups/import', { csvText });
      }

      toast.success(res.data.message || 'CSV import completed');
      onImported?.();
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error, 'CSV import failed'));
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">Import Startups & Founders (CSV)</h3>
            <p className="text-xs text-slate-500">
              Requires <code className="rounded bg-slate-100 px-1">companyName</code>,{' '}
              <code className="rounded bg-slate-100 px-1">industry</code>, and{' '}
              <code className="rounded bg-slate-100 px-1">sourceUrl</code> per row.
            </p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleImport} className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4">
            <div className="text-sm">
              <p className="font-medium text-slate-800">
                {selectedFile ? `Selected: ${selectedFile.name}` : 'Choose a CSV file'}
              </p>
              <p className="text-xs text-slate-500">Max 2 MB • UTF-8 CSV with header row</p>
            </div>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100">
              <Upload className="h-3.5 w-3.5" />
              Select CSV
              <input
                type="file"
                accept=".csv,text/csv"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                className="hidden"
              />
            </label>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-medium text-slate-700">
                Or paste CSV rows directly
              </label>
              <button
                type="button"
                onClick={() => {
                  setSelectedFile(null);
                  setCsvText(SAMPLE_CSV);
                }}
                className="text-xs font-semibold text-blue-600 hover:underline"
              >
                Load Demo Sample CSV
              </button>
            </div>
            <textarea
              rows={6}
              value={csvText}
              onChange={(e) => {
                setSelectedFile(null);
                setCsvText(e.target.value);
              }}
              placeholder="companyName,website,industry,description,location,companySize,careersPage,sourceUrl,recordType,founderName,designation,linkedinUrl,email,emailVerificationStatus,professionalBackground,skills"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-xs focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={importing}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {importing ? 'Importing...' : 'Import Records'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
