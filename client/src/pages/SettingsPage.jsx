import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Bot,
  KeyRound,
  LogOut,
  Mail,
  Save,
  Shield,
  User,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import ConfirmDialog from '../components/ConfirmDialog';
import { getErrorMessage } from '../utils/formatters';

export default function SettingsPage() {
  const { logout, updateUserState } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);

  const [form, setForm] = useState({
    name: '',
    email: '',
    ollamaUrl: '',
    ollamaModel: '',
    defaultOllamaUrl: '',
    defaultOllamaModel: '',
    smtpHost: '',
    smtpPort: 587,
    smtpSecure: false,
    smtpUser: '',
    smtpPass: '',
    smtpFrom: '',
    hasSmtpPassword: false,
    envSmtpConfigured: false,
    clearSmtpPass: false,
    currentPassword: '',
    newPassword: '',
  });

  useEffect(() => {
    api
      .get('/settings')
      .then((res) => {
        const s = res.data.settings || {};
        setForm((prev) => ({
          ...prev,
          name: s.name || '',
          email: s.email || '',
          ollamaUrl: s.ollamaUrl || '',
          ollamaModel: s.ollamaModel || '',
          defaultOllamaUrl: s.defaultOllamaUrl || 'http://127.0.0.1:11434',
          defaultOllamaModel: s.defaultOllamaModel || 'llama3.2',
          smtpHost: s.smtpHost || '',
          smtpPort: s.smtpPort || 587,
          smtpSecure: Boolean(s.smtpSecure),
          smtpUser: s.smtpUser || '',
          smtpFrom: s.smtpFrom || '',
          hasSmtpPassword: Boolean(s.hasSmtpPassword),
          envSmtpConfigured: Boolean(s.envSmtpConfigured),
        }));
      })
      .catch((error) => toast.error(getErrorMessage(error, 'Failed to load settings')))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        ollamaUrl: form.ollamaUrl,
        ollamaModel: form.ollamaModel,
        smtpHost: form.smtpHost,
        smtpPort: Number(form.smtpPort) || 587,
        smtpSecure: form.smtpSecure,
        smtpUser: form.smtpUser,
        smtpFrom: form.smtpFrom,
        clearSmtpPass: form.clearSmtpPass,
      };

      if (form.smtpPass.trim()) {
        payload.smtpPass = form.smtpPass;
      }
      if (form.newPassword) {
        payload.currentPassword = form.currentPassword;
        payload.newPassword = form.newPassword;
      }

      const res = await api.put('/settings', payload);
      const updated = res.data.settings;
      if (res.data.user) {
        updateUserState(res.data.user);
      }

      setForm((prev) => ({
        ...prev,
        smtpPass: '',
        clearSmtpPass: false,
        currentPassword: '',
        newPassword: '',
        hasSmtpPassword: Boolean(updated?.hasSmtpPassword),
      }));
      toast.success(res.data.message || 'Settings saved');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to update settings'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading settings..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Settings</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your account, local Ollama AI model, and SMTP test-email configuration.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setLogoutOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
        >
          <LogOut className="h-4 w-4" />
          Log Out
        </button>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Account */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <User className="h-4 w-4 text-blue-600" />
              Account & Profile
            </h2>
            <Link to="/profile" className="text-xs font-semibold text-blue-600 hover:underline">
              Edit Resume & Skills
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Full Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Account Email <span className="font-normal text-slate-400">(verified test recipient)</span>
              </label>
              <input
                type="email"
                disabled
                value={form.email}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500"
              />
            </div>
          </div>
        </div>

        {/* Ollama AI Config */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <Bot className="h-4 w-4 text-blue-600" />
            Local AI Configuration (Ollama)
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Uses free, local open-source models via Ollama. When unavailable, the app automatically falls back to grounded templates.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Ollama URL</label>
              <input
                type="url"
                value={form.ollamaUrl}
                onChange={(e) => setForm({ ...form, ollamaUrl: e.target.value })}
                placeholder={`Default: ${form.defaultOllamaUrl}`}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Ollama Model Name</label>
              <input
                type="text"
                value={form.ollamaModel}
                onChange={(e) => setForm({ ...form, ollamaModel: e.target.value })}
                placeholder={`Default: ${form.defaultOllamaModel}`}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* SMTP Config */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <Mail className="h-4 w-4 text-blue-600" />
              SMTP Configuration (Test Emails Only)
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
              <Shield className="h-3 w-3" />
              {form.hasSmtpPassword
                ? 'Custom SMTP password stored securely'
                : form.envSmtpConfigured
                ? 'Using server .env SMTP defaults'
                : 'SMTP not configured'}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Passwords are never sent back to the browser. Test emails only go to {form.email}.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-slate-700">SMTP Host</label>
              <input
                type="text"
                value={form.smtpHost}
                onChange={(e) => setForm({ ...form, smtpHost: e.target.value })}
                placeholder="smtp.gmail.com or sandbox.smtp.mailtrap.io"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">SMTP Port</label>
              <input
                type="number"
                value={form.smtpPort}
                onChange={(e) => setForm({ ...form, smtpPort: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">SMTP Username</label>
              <input
                type="text"
                value={form.smtpUser}
                onChange={(e) => setForm({ ...form, smtpUser: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                SMTP Password / App Password
              </label>
              <input
                type="password"
                value={form.smtpPass}
                onChange={(e) => setForm({ ...form, smtpPass: e.target.value })}
                placeholder={form.hasSmtpPassword ? '•••••••• (leave blank to keep)' : 'Enter SMTP password'}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">From Email</label>
              <input
                type="email"
                value={form.smtpFrom}
                onChange={(e) => setForm({ ...form, smtpFrom: e.target.value })}
                placeholder="Optional sender email"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-6 text-xs text-slate-600">
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={form.smtpSecure}
                onChange={(e) => setForm({ ...form, smtpSecure: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-blue-600"
              />
              Use SSL/TLS (Port 465)
            </label>
            {form.hasSmtpPassword && (
              <label className="inline-flex cursor-pointer items-center gap-2 text-red-600">
                <input
                  type="checkbox"
                  checked={form.clearSmtpPass}
                  onChange={(e) => setForm({ ...form, clearSmtpPass: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-red-600"
                />
                Clear saved SMTP password
              </label>
            )}
          </div>
        </div>

        {/* Password Change */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <KeyRound className="h-4 w-4 text-blue-600" />
            Change Password <span className="text-xs font-normal text-slate-400">(optional)</span>
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Current Password</label>
              <input
                type="password"
                value={form.currentPassword}
                onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">New Password</label>
              <input
                type="password"
                value={form.newPassword}
                onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
                placeholder="Minimum 6 characters"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>

      <ConfirmDialog
        open={logoutOpen}
        title="Log out of FounderReach AI?"
        description="You will need to sign back in to manage your campaigns and tracker."
        confirmLabel="Log Out"
        variant="primary"
        onConfirm={() => {
          setLogoutOpen(false);
          logout();
          navigate('/login');
        }}
        onCancel={() => setLogoutOpen(false)}
      />
    </div>
  );
}
