import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Bot,
  Copy,
  FileText,
  RefreshCw,
  Save,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import ConfirmDialog from '../components/ConfirmDialog';
import { OutreachStatusBadge } from '../components/Badges';
import { formatDate, getErrorMessage } from '../utils/formatters';

export default function CampaignsPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const preselectedFounderId = searchParams.get('founderId') || '';

  const [founders, setFounders] = useState([]);
  const [drafts, setDrafts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedFounderId, setSelectedFounderId] = useState(preselectedFounderId);
  const [customRole, setCustomRole] = useState('');
  const [currentOutreachId, setCurrentOutreachId] = useState(null);
  const [subject, setSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');
  const [saveStatus, setSaveStatus] = useState('Draft');
  const [generationMeta, setGenerationMeta] = useState(null);

  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [sendingTest, setSendingTest] = useState(false);
  const [confirmTestOpen, setConfirmTestOpen] = useState(false);

  const loadWorkspaceData = async () => {
    try {
      const [foundersRes, outreachRes] = await Promise.all([
        api.get('/founders', { params: { limit: 50 } }),
        api.get('/outreach'),
      ]);
      const list = foundersRes.data.founders || [];
      setFounders(list);
      setDrafts(outreachRes.data.outreach || []);

      if (preselectedFounderId) {
        setSelectedFounderId(preselectedFounderId);
      } else if (!selectedFounderId && list.length > 0) {
        setSelectedFounderId(list[0]._id);
      }
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load campaign studio'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorkspaceData();
  }, [preselectedFounderId]);

  const handleGenerateEmail = async () => {
    if (!selectedFounderId) {
      toast.error('Please select a founder first');
      return;
    }

    setGenerating(true);
    try {
      const res = await api.post('/emails/generate', {
        founderId: selectedFounderId,
        customRole: customRole.trim(),
      });
      setSubject(res.data.subject || '');
      setEmailBody(res.data.emailBody || '');
      setCurrentOutreachId(null);
      setGenerationMeta({
        method: res.data.generationMethod,
        modelUsed: res.data.modelUsed,
        fallbackReason: res.data.fallbackReason,
      });

      if (res.data.generationMethod === 'ollama') {
        toast.success(`Email generated using local AI (${res.data.modelUsed})`);
      } else {
        toast.success('Email generated using template fallback');
      }
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to generate email'));
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveDraft = async () => {
    if (!selectedFounderId || !subject.trim() || !emailBody.trim()) {
      toast.error('Select a founder and ensure subject & body are filled');
      return;
    }

    setSaving(true);
    try {
      const res = await api.post('/emails/save-draft', {
        founderId: selectedFounderId,
        outreachId: currentOutreachId,
        subject: subject.trim(),
        emailBody: emailBody.trim(),
        status: saveStatus,
        generationMethod: generationMeta?.method || 'manual',
        modelUsed: generationMeta?.modelUsed || '',
      });
      setCurrentOutreachId(res.data.outreach?._id || null);
      toast.success('Draft saved to Email Tracker');
      const outreachRes = await api.get('/outreach');
      setDrafts(outreachRes.data.outreach || []);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to save draft'));
    } finally {
      setSaving(false);
    }
  };

  const handleCopyEmail = async () => {
    if (!subject && !emailBody) {
      toast.error('Nothing to copy yet');
      return;
    }
    try {
      await navigator.clipboard.writeText(`Subject: ${subject}\n\n${emailBody}`);
      toast.success('Email copied to clipboard');
    } catch {
      toast.error('Could not access clipboard');
    }
  };

  const handleSendTestEmail = async () => {
    setConfirmTestOpen(false);
    setSendingTest(true);
    try {
      const res = await api.post('/emails/test-send', {
        founderId: selectedFounderId,
        outreachId: currentOutreachId,
        subject: subject.trim(),
        emailBody: emailBody.trim(),
        generationMethod: generationMeta?.method || 'manual',
        modelUsed: generationMeta?.modelUsed || '',
      });
      toast.success(res.data.message);
      if (res.data.outreach?._id) {
        setCurrentOutreachId(res.data.outreach._id);
      }
      const outreachRes = await api.get('/outreach');
      setDrafts(outreachRes.data.outreach || []);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to send test email'));
    } finally {
      setSendingTest(false);
    }
  };

  const loadExistingDraft = (draft) => {
    setSelectedFounderId(draft.founderId?._id || '');
    setCurrentOutreachId(draft._id);
    setSubject(draft.subject || '');
    setEmailBody(draft.emailBody || '');
    setSaveStatus(draft.status === 'Ready to Send' ? 'Ready to Send' : 'Draft');
    setGenerationMeta({
      method: draft.generationMethod || 'manual',
      modelUsed: draft.modelUsed || '',
      fallbackReason: '',
    });
  };

  if (loading) {
    return <LoadingSpinner label="Loading AI Email Studio..." />;
  }

  const selectedFounder = founders.find((f) => f._id === selectedFounderId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          My Campaigns — AI Cold Email Studio
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Generate personalized cold emails grounded in your resume and the founder’s profile.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left/Main Email Studio */}
        <div className="space-y-4 lg:col-span-2">
          {/* Founder Selector & Generate Controls */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Target Startup Founder
                </label>
                <select
                  value={selectedFounderId}
                  onChange={(e) => setSelectedFounderId(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                >
                  <option value="">Select a founder...</option>
                  {founders.map((f) => (
                    <option key={f._id} value={f._id}>
                      {f.fullName} — {f.company} ({f.matchScore}% match)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Target Role Focus <span className="font-normal text-slate-400">(optional)</span>
                </label>
                <input
                  type="text"
                  value={customRole}
                  onChange={(e) => setCustomRole(e.target.value)}
                  placeholder="e.g. Full-Stack Intern, Backend Engineer"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            {selectedFounder && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
                <span>
                  {selectedFounder.designation} at{' '}
                  <strong className="text-slate-900">{selectedFounder.company}</strong> •{' '}
                  {selectedFounder.startup?.industry || 'Startup'} ({selectedFounder.startup?.location || 'Unknown'})
                </span>
                <Link
                  to={`/founders/${selectedFounder._id}`}
                  className="font-semibold text-blue-600 hover:underline"
                >
                  View Founder Profile
                </Link>
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleGenerateEmail}
                disabled={generating || !selectedFounderId}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
              >
                {subject ? <RefreshCw className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
                {generating
                  ? 'Generating...'
                  : subject
                  ? 'Regenerate Email'
                  : 'Generate Personalized Email'}
              </button>

              {generationMeta && (
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ${
                      generationMeta.method === 'ollama'
                        ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                        : 'bg-amber-50 text-amber-700 ring-amber-200'
                    }`}
                  >
                    <Bot className="h-3.5 w-3.5" />
                    {generationMeta.method === 'ollama'
                      ? `Local AI (Ollama: ${generationMeta.modelUsed})`
                      : generationMeta.method === 'template'
                      ? 'Template Fallback'
                      : 'Manual Draft'}
                  </span>
                </div>
              )}
            </div>

            {generationMeta?.fallbackReason && (
              <p className="mt-2 text-xs text-amber-700">{generationMeta.fallbackReason}</p>
            )}
          </div>

          {/* Email Editor */}
          <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Email Subject
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Click 'Generate Personalized Email' or write your own subject..."
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Email Body
              </label>
              <textarea
                rows={12}
                value={emailBody}
                onChange={(e) => setEmailBody(e.target.value)}
                placeholder="Your personalized cold email will appear here..."
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm leading-relaxed text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div className="rounded-lg border border-blue-100 bg-blue-50/60 p-3 text-xs text-slate-700">
              <p className="flex items-center gap-1.5 font-semibold text-blue-900">
                <ShieldCheck className="h-4 w-4 text-blue-600" />
                Safety Guardrail: Test Email Only
              </p>
              <p className="mt-0.5 text-slate-600">
                Test emails are sent strictly to your own account email (<strong>{user?.email}</strong>). Real founders are never emailed automatically.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={saveStatus}
                  onChange={(e) => setSaveStatus(e.target.value)}
                  className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700"
                >
                  <option value="Draft">Save as Draft</option>
                  <option value="Ready to Send">Mark Ready to Send</option>
                </select>

                <button
                  type="button"
                  onClick={handleSaveDraft}
                  disabled={saving || !subject.trim() || !emailBody.trim()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  <Save className="h-3.5 w-3.5" />
                  {saving ? 'Saving...' : currentOutreachId ? 'Update Draft' : 'Save Draft'}
                </button>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy Email
                </button>
              </div>

              <button
                type="button"
                disabled={sendingTest || !subject.trim() || !emailBody.trim()}
                onClick={() => setConfirmTestOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                {sendingTest ? 'Sending Test...' : 'Send Test Email to Myself'}
              </button>
            </div>
          </div>
        </div>

        {/* Right Sidebar: Recent Saved Drafts */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <FileText className="h-4 w-4 text-slate-500" />
              Saved Drafts & Outreach
            </h2>
            <Link to="/tracker" className="text-xs font-semibold text-blue-600 hover:underline">
              Full Tracker
            </Link>
          </div>

          {drafts.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500">
              No drafts saved yet. Generate an email and click Save Draft to see it here.
            </p>
          ) : (
            <div className="space-y-2.5">
              {drafts.slice(0, 8).map((draft) => (
                <button
                  key={draft._id}
                  type="button"
                  onClick={() => loadExistingDraft(draft)}
                  className={`w-full rounded-lg border p-3 text-left transition ${
                    currentOutreachId === draft._id
                      ? 'border-blue-300 bg-blue-50/50'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-semibold text-slate-900">
                      {draft.founderId?.fullName || 'Founder'}
                    </span>
                    <OutreachStatusBadge status={draft.status} />
                  </div>
                  <p className="mt-1 truncate text-xs text-slate-600">{draft.subject}</p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {draft.founderId?.company || 'Startup'} • {formatDate(draft.updatedAt)}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmTestOpen}
        title="Send Test Email to Yourself?"
        description={`This will send a test preview to ${user?.email} using your configured SMTP settings. No email is sent to any founder.`}
        confirmLabel="Send Test Email"
        variant="primary"
        loading={sendingTest}
        onConfirm={handleSendTestEmail}
        onCancel={() => setConfirmTestOpen(false)}
      />
    </div>
  );
}
