import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  Bookmark,
  Building2,
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  Sparkles,
  Users,
} from 'lucide-react';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import {
  EmailVerificationBadge,
  MatchScoreBadge,
  RecordTypeBadge,
} from '../components/Badges';
import { getErrorMessage } from '../utils/formatters';

export default function FounderProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [founder, setFounder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get(`/founders/${id}`)
      .then((res) => setFounder(res.data.founder))
      .catch((error) => toast.error(getErrorMessage(error, 'Failed to load founder profile')))
      .finally(() => setLoading(false));
  }, [id]);

  const handleToggleSave = async () => {
    if (!founder) return;
    setSaving(true);
    try {
      const res = await api.post(`/founders/${founder._id}/save`);
      setFounder((prev) => ({ ...prev, isSaved: res.data.isSaved }));
      toast.success(res.data.message);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to update shortlist'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading founder profile..." />;
  }

  if (!founder) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <p className="text-sm text-slate-600">Founder profile could not be found.</p>
        <Link
          to="/founders"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Discovery
        </Link>
      </div>
    );
  }

  const startup = founder.startup || {};
  const breakdown = founder.scoreBreakdown || {};

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('/founders')}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Discovery
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={saving}
            onClick={handleToggleSave}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-sm font-semibold transition ${
              founder.isSaved
                ? 'border-blue-200 bg-blue-50 text-blue-700'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${founder.isSaved ? 'fill-current' : ''}`} />
            {founder.isSaved ? 'Saved in Shortlist' : 'Save Founder'}
          </button>

          <Link
            to={`/campaigns?founderId=${founder._id}`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Sparkles className="h-4 w-4" />
            Generate Email
          </Link>
        </div>
      </div>

      {/* Main Profile Header Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-bold text-slate-900">{founder.fullName}</h1>
              <MatchScoreBadge score={founder.matchScore} />
              <RecordTypeBadge recordType={founder.recordType} />
            </div>
            <p className="mt-1 text-base text-slate-600">
              {founder.designation} at{' '}
              <span className="font-semibold text-slate-900">{founder.company}</span>
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <Building2 className="h-3.5 w-3.5" />
                {startup.industry || 'Startup'}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {startup.location || 'Unknown'}
              </span>
              <span className="inline-flex items-center gap-1">
                <Users className="h-3.5 w-3.5" />
                Size: {startup.companySize || 'Unknown'}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-start gap-2 md:items-end">
            <EmailVerificationBadge status={founder.emailVerificationStatus} />
            <span className="text-xs text-slate-500">
              Contact Email:{' '}
              {founder.email ? (
                <span className="font-medium text-slate-800">{founder.email}</span>
              ) : (
                <span className="italic text-slate-400">Not verified / Unavailable</span>
              )}
            </span>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-3 border-t border-slate-100 pt-4 text-xs">
          {startup.website && (
            <a
              href={startup.website}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50"
            >
              <Globe className="h-3.5 w-3.5" />
              Company Website
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
          {startup.careersPage && (
            <a
              href={startup.careersPage}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50"
            >
              Careers Page
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
          {founder.linkedinUrl ? (
            <a
              href={founder.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-blue-700 hover:bg-blue-50"
            >
              LinkedIn Profile
              <ExternalLink className="h-3 w-3" />
            </a>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-lg border border-slate-100 bg-slate-50 px-3 py-1.5 text-slate-400">
              LinkedIn URL not provided
            </span>
          )}
          <span className="inline-flex items-center gap-1 rounded-lg border border-slate-100 bg-slate-50 px-3 py-1.5 text-slate-500">
            Source: {founder.sourceUrl}
          </span>
        </div>
      </div>

      {/* Details & Match Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-base font-semibold text-slate-900">Company Description</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {startup.description || 'No company description available.'}
            </p>

            <h2 className="mt-6 text-base font-semibold text-slate-900">
              Founder Professional Background
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {founder.professionalBackground || 'No professional background recorded.'}
            </p>

            <h2 className="mt-6 text-base font-semibold text-slate-900">Recorded Skills & Focus</h2>
            {founder.skills?.length ? (
              <div className="mt-2.5 flex flex-wrap gap-2">
                {founder.skills.map((sk) => (
                  <span
                    key={sk}
                    className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                  >
                    {sk}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-sm text-slate-400">No skills recorded.</p>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-base font-semibold text-slate-900">Why This Founder Matches</h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              {(founder.matchReasons || []).map((reason) => (
                <li key={reason} className="rounded-lg bg-slate-50 p-2.5 text-xs leading-relaxed">
                  {reason}
                </li>
              ))}
            </ul>

            <h3 className="mt-5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Score Breakdown (Total {founder.matchScore}%)
            </h3>
            <div className="mt-3 space-y-2.5 text-xs">
              {[
                { label: 'Skills Relevance', val: breakdown.skills || 0, max: 40 },
                { label: 'Industry Relevance', val: breakdown.industry || 0, max: 25 },
                { label: 'Education & Experience', val: breakdown.experience || 0, max: 15 },
                { label: 'Interests & Role Fit', val: breakdown.interests || 0, max: 10 },
                { label: 'Preferred Location', val: breakdown.location || 0, max: 10 },
              ].map((row) => (
                <div key={row.label}>
                  <div className="mb-1 flex justify-between text-slate-600">
                    <span>{row.label}</span>
                    <span className="font-semibold">
                      {row.val}/{row.max}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-blue-600"
                      style={{ width: `${Math.round((row.val / row.max) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-4 text-xs text-slate-700">
            <p className="flex items-center gap-1.5 font-semibold text-blue-900">
              <Mail className="h-3.5 w-3.5" />
              Responsible Outreach Policy
            </p>
            <p className="mt-1 leading-relaxed text-slate-600">
              Emails can be generated, edited, and saved as drafts. Test sends go strictly to your own email address so real founders are never emailed accidentally.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
