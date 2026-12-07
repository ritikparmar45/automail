import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  AlertCircle,
  CheckCircle2,
  FileUp,
  Save,
  Sparkles,
  User,
} from 'lucide-react';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { arrayToCommaText, getErrorMessage } from '../utils/formatters';

const EMPTY_FORM = {
  fullName: '',
  email: '',
  education: '',
  college: '',
  degree: '',
  graduationYear: '',
  technicalSkills: '',
  workExperience: '',
  projects: '',
  interests: '',
  preferredJobRoles: '',
  preferredLocations: '',
  resumeFileName: '',
};

export default function ProfilePage() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [pendingReview, setPendingReview] = useState(false);
  const [parseWarnings, setParseWarnings] = useState([]);

  useEffect(() => {
    api
      .get('/profile')
      .then((res) => {
        const p = res.data.profile || {};
        setForm({
          fullName: p.fullName || '',
          email: p.email || '',
          education: p.education || '',
          college: p.college || '',
          degree: p.degree || '',
          graduationYear: p.graduationYear || '',
          technicalSkills: arrayToCommaText(p.technicalSkills),
          workExperience: (p.workExperience || []).join('\n'),
          projects: (p.projects || []).join('\n'),
          interests: arrayToCommaText(p.interests),
          preferredJobRoles: arrayToCommaText(p.preferredJobRoles),
          preferredLocations: arrayToCommaText(p.preferredLocations),
          resumeFileName: p.resumeFileName || '',
        });
      })
      .catch((error) => toast.error(getErrorMessage(error, 'Failed to load profile')))
      .finally(() => setLoading(false));
  }, []);

  const handleFieldChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.pdf')) {
      toast.error('Please upload a PDF file');
      return;
    }

    const formData = new FormData();
    formData.append('resume', file);

    setUploading(true);
    try {
      const res = await api.post('/profile/upload-resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const ext = res.data.extracted || {};
      setForm((prev) => ({
        ...prev,
        fullName: ext.fullName || prev.fullName,
        email: ext.email || prev.email,
        education: ext.education || '',
        college: ext.college || '',
        degree: ext.degree || '',
        graduationYear: ext.graduationYear || '',
        technicalSkills: arrayToCommaText(ext.technicalSkills),
        workExperience: (ext.workExperience || []).join('\n'),
        projects: (ext.projects || []).join('\n'),
        interests: arrayToCommaText(ext.interests),
        preferredJobRoles: ext.preferredJobRoles?.length
          ? arrayToCommaText(ext.preferredJobRoles)
          : prev.preferredJobRoles,
        preferredLocations: ext.preferredLocations?.length
          ? arrayToCommaText(ext.preferredLocations)
          : prev.preferredLocations,
        resumeFileName: res.data.resumeFileName || file.name,
      }));
      setParseWarnings(res.data.warnings || []);
      setPendingReview(true);
      toast.success('Resume parsed! Review the extracted fields below and click Save.');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to parse resume PDF'));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        workExperience: form.workExperience
          .split(/\r?\n/)
          .map((line) => line.trim())
          .filter(Boolean),
        projects: form.projects
          .split(/\r?\n/)
          .map((line) => line.trim())
          .filter(Boolean),
      };

      const res = await api.put('/profile', payload);
      setPendingReview(false);
      toast.success(res.data.message || 'Profile saved to MongoDB');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to save profile'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading your profile..." />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">My Profile & Resume</h1>
        <p className="mt-1 text-sm text-slate-500">
          Upload your PDF resume to extract details automatically, review them, and save to your profile.
        </p>
      </div>

      {/* Resume Upload Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <FileUp className="h-4 w-4 text-blue-600" />
              Resume PDF Extraction
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Extracts only information present in your PDF (max 5 MB). Missing fields stay blank so nothing is invented.
            </p>
            {form.resumeFileName && (
              <p className="mt-1.5 text-xs font-medium text-slate-700">
                Current file: <span className="text-blue-600">{form.resumeFileName}</span>
              </p>
            )}
          </div>

          <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700">
            <FileUp className="h-4 w-4" />
            {uploading ? 'Extracting PDF...' : 'Upload PDF Resume'}
            <input
              type="file"
              accept="application/pdf,.pdf"
              onChange={handleResumeUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>
        </div>

        {pendingReview && (
          <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4">
            <div className="flex items-start gap-2.5">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <div className="text-sm">
                <p className="font-semibold text-amber-900">
                  Review Extracted Information Before Saving
                </p>
                <p className="mt-0.5 text-amber-800">
                  Verify the fields below, add preferred job roles or locations if missing, then click{' '}
                  <span className="font-semibold">Confirm & Save Profile</span>.
                </p>
                {parseWarnings.length > 0 && (
                  <ul className="mt-2 list-disc space-y-0.5 pl-4 text-xs text-amber-800">
                    {parseWarnings.map((w) => (
                      <li key={w}>{w}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Editable Profile Form */}
      <form
        onSubmit={handleSaveProfile}
        className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-slate-500" />
            <h2 className="text-base font-semibold text-slate-900">Candidate Details</h2>
          </div>
          {!pendingReview && form.technicalSkills && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Saved in database
            </span>
          )}
          {pendingReview && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700">
              <AlertCircle className="h-3.5 w-3.5" />
              Unsaved review changes
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Full Name</label>
            <input
              type="text"
              value={form.fullName}
              onChange={(e) => handleFieldChange('fullName', e.target.value)}
              placeholder="e.g. Ritik Kumar"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => handleFieldChange('email', e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">College / University</label>
            <input
              type="text"
              value={form.college}
              onChange={(e) => handleFieldChange('college', e.target.value)}
              placeholder="e.g. IIT Delhi / VIT Vellore"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Degree</label>
              <input
                type="text"
                value={form.degree}
                onChange={(e) => handleFieldChange('degree', e.target.value)}
                placeholder="e.g. B.Tech CSE"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Graduation Year</label>
              <input
                type="text"
                value={form.graduationYear}
                onChange={(e) => handleFieldChange('graduationYear', e.target.value)}
                placeholder="e.g. 2026"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">Education Summary</label>
          <input
            type="text"
            value={form.education}
            onChange={(e) => handleFieldChange('education', e.target.value)}
            placeholder="e.g. B.Tech in Computer Science, XYZ Institute (2022-2026)"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            Technical Skills <span className="font-normal text-slate-400">(comma-separated)</span>
          </label>
          <input
            type="text"
            value={form.technicalSkills}
            onChange={(e) => handleFieldChange('technicalSkills', e.target.value)}
            placeholder="React, Node.js, Express, MongoDB, TypeScript, Tailwind CSS"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Work Experience <span className="font-normal text-slate-400">(one entry per line)</span>
            </label>
            <textarea
              rows={4}
              value={form.workExperience}
              onChange={(e) => handleFieldChange('workExperience', e.target.value)}
              placeholder="Software Engineering Intern at ABC Corp — Built REST APIs with Node.js"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Projects <span className="font-normal text-slate-400">(one entry per line)</span>
            </label>
            <textarea
              rows={4}
              value={form.projects}
              onChange={(e) => handleFieldChange('projects', e.target.value)}
              placeholder="Built a MERN task automation dashboard with JWT authentication"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Interests <span className="font-normal text-slate-400">(comma-separated)</span>
            </label>
            <input
              type="text"
              value={form.interests}
              onChange={(e) => handleFieldChange('interests', e.target.value)}
              placeholder="SaaS, Fintech, Developer Tools, AI"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Preferred Job Roles <span className="font-normal text-slate-400">(comma-separated)</span>
            </label>
            <input
              type="text"
              value={form.preferredJobRoles}
              onChange={(e) => handleFieldChange('preferredJobRoles', e.target.value)}
              placeholder="Full-Stack Developer, Backend Intern"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Preferred Locations <span className="font-normal text-slate-400">(comma-separated)</span>
            </label>
            <input
              type="text"
              value={form.preferredLocations}
              onChange={(e) => handleFieldChange('preferredLocations', e.target.value)}
              placeholder="Bengaluru, Mumbai, Remote"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
        </div>

        <div className="flex justify-end border-t border-slate-100 pt-4">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : pendingReview ? 'Confirm & Save Profile' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}
