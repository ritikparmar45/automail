import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowRight,
  Bookmark,
  Building2,
  Compass,
  FileText,
  Mail,
  Send,
  ShieldCheck,
  Sparkles,
  TestTube2,
  UserCheck,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import {
  EmailVerificationBadge,
  MatchScoreBadge,
  OutreachStatusBadge,
  RecordTypeBadge,
} from '../components/Badges';
import { formatDate, getErrorMessage, OUTREACH_STATUSES } from '../utils/formatters';

function PublicDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/dashboard/public')
      .then((res) => setData(res.data))
      .catch((error) => toast.error(getErrorMessage(error, 'Failed to load dashboard')))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <LoadingSpinner label="Loading dashboard..." />;
  }

  const stats = data?.stats || {};
  const founders = data?.founders || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">
            Browse Indian startup founders and outreach tools. Sign in to personalize matches and save drafts.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/login"
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Sign In
          </Link>
          <Link
            to="/register"
            className="rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Create Account
          </Link>
        </div>
      </div>

      {/* Simple Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Startups in Database</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <Building2 className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">{stats.totalStartups ?? 0}</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Founders Listed</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <Compass className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">{stats.totalFounders ?? 0}</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Verified Public Records</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <ShieldCheck className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">{stats.verifiedCount ?? 0}</p>
        </div>
      </div>

      {/* Founders Directory Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="flex flex-col justify-between gap-2 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Indian Startup Founders</h2>
            <p className="text-xs text-slate-500">
              Sign in to calculate resume match scores, shortlist founders, and generate cold emails.
            </p>
          </div>
          <Link
            to="/register"
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
          >
            Get started
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {founders.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Compass}
              title="No founders found yet"
              description="Sign in to add or import startups and founders."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Founder</th>
                  <th className="px-5 py-3">Company & Industry</th>
                  <th className="px-5 py-3">Location</th>
                  <th className="px-5 py-3">Skills</th>
                  <th className="px-5 py-3">Record</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {founders.map((founder) => (
                  <tr key={founder._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3">
                      <p className="font-semibold text-slate-900">{founder.fullName}</p>
                      <p className="text-xs text-slate-500">{founder.designation}</p>
                    </td>
                    <td className="px-5 py-3">
                      <p className="font-medium text-slate-800">{founder.company}</p>
                      <p className="text-xs text-slate-500">{founder.industry}</p>
                    </td>
                    <td className="px-5 py-3 text-xs text-slate-600">{founder.location}</td>
                    <td className="px-5 py-3">
                      <div className="flex flex-wrap gap-1">
                        {(founder.skills || []).map((skill) => (
                          <span
                            key={skill}
                            className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex flex-col items-start gap-1">
                        <RecordTypeBadge recordType={founder.recordType} />
                        <EmailVerificationBadge status={founder.emailVerificationStatus} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading || !isAuthenticated) {
      setLoading(false);
      return;
    }

    setLoading(true);
    api
      .get('/dashboard/stats')
      .then((res) => setData(res.data))
      .catch((error) => toast.error(getErrorMessage(error, 'Failed to load dashboard')))
      .finally(() => setLoading(false));
  }, [authLoading, isAuthenticated]);

  if (authLoading) {
    return <LoadingSpinner label="Loading workspace..." />;
  }

  if (!isAuthenticated) {
    return <PublicDashboard />;
  }

  if (loading) {
    return <LoadingSpinner label="Loading your outreach dashboard..." />;
  }

  const stats = data?.stats || {};
  const statusDistribution = data?.statusDistribution || {};
  const recommendedFounders = data?.recommendedFounders || [];
  const recentDrafts = data?.recentDrafts || [];
  const recentActivity = data?.recentActivity || [];

  const summaryCards = [
    {
      label: 'Total Founders Discovered',
      value: stats.totalFounders ?? 0,
      icon: Compass,
      accent: 'text-blue-600 bg-blue-50',
    },
    {
      label: 'Saved Founders',
      value: stats.savedFounders ?? 0,
      icon: Bookmark,
      accent: 'text-indigo-600 bg-indigo-50',
    },
    {
      label: 'Emails Drafted',
      value: stats.emailsDrafted ?? 0,
      icon: FileText,
      accent: 'text-amber-600 bg-amber-50',
    },
    {
      label: 'Test Emails Sent',
      value: stats.testEmailsSent ?? 0,
      icon: TestTube2,
      accent: 'text-sky-600 bg-sky-50',
    },
    {
      label: 'Actual Emails Sent',
      value: stats.actualEmailsSent ?? 0,
      icon: Send,
      accent: 'text-emerald-600 bg-emerald-50',
    },
  ];

  const totalOutreach = stats.totalOutreach || 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">
            Overview of your startup founder matching and cold outreach pipeline.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/founders"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Compass className="h-4 w-4 text-slate-500" />
            Discover Founders
          </Link>
          <Link
            to="/campaigns"
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            <Sparkles className="h-4 w-4" />
            Generate Cold Email
          </Link>
        </div>
      </div>

      {!data?.profileCompleted && (
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50/70 p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <UserCheck className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Complete your profile for accurate founder matching
              </h2>
              <p className="mt-0.5 text-sm text-slate-600">
                Upload your PDF resume or add your skills and preferred Indian cities to score relevant startup founders.
              </p>
            </div>
          </div>
          <Link
            to="/profile"
            className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Setup Profile
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">{card.label}</span>
                <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${card.accent}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-slate-900">{card.value}</p>
            </div>
          );
        })}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recommended Founders */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Recommended Founders</h2>
              <p className="text-xs text-slate-500">
                Top matches based on your skills, interests, and preferred locations
              </p>
            </div>
            <Link
              to="/founders"
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              View all
            </Link>
          </div>

          {recommendedFounders.length === 0 ? (
            <EmptyState
              icon={Compass}
              title="No founders in the database yet"
              description="Add or import Indian startup founders in Discover Founders to see recommendations."
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {recommendedFounders.map((founder) => (
                <div
                  key={founder._id}
                  className="flex flex-col justify-between gap-3 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/founders/${founder._id}`}
                        className="text-sm font-semibold text-slate-900 hover:text-blue-600"
                      >
                        {founder.fullName}
                      </Link>
                      <MatchScoreBadge score={founder.matchScore} />
                      <RecordTypeBadge recordType={founder.recordType} />
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600">
                      {founder.designation} at <span className="font-medium">{founder.company}</span> •{' '}
                      {founder.industry} • {founder.location}
                    </p>
                    {founder.matchReasons?.[0] && (
                      <p className="mt-1 truncate text-xs text-slate-500">
                        {founder.matchReasons[0]}
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Link
                      to={`/founders/${founder._id}`}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Profile
                    </Link>
                    <Link
                      to={`/campaigns?founderId=${founder._id}`}
                      className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
                    >
                      Draft Email
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Outreach Status Distribution */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Outreach Distribution</h2>
              <p className="text-xs text-slate-500">Breakdown across {totalOutreach} records</p>
            </div>
            <Link to="/tracker" className="text-xs font-semibold text-blue-600 hover:underline">
              Tracker
            </Link>
          </div>

          <div className="space-y-3">
            {OUTREACH_STATUSES.map((status) => {
              const count = statusDistribution[status] || 0;
              const pct = totalOutreach > 0 ? Math.round((count / totalOutreach) * 100) : 0;
              return (
                <div key={status}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">{status}</span>
                    <span className="text-slate-500">{count}</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-blue-600 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Grid: Recent Drafts & Recent Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Recent Email Drafts</h2>
            <Link to="/campaigns" className="text-xs font-semibold text-blue-600 hover:underline">
              Open Studio
            </Link>
          </div>

          {recentDrafts.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="No saved drafts yet"
              description="Generate a personalized cold email for any startup founder and save it as a draft."
              action={
                <Link
                  to="/campaigns"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  Create First Draft
                </Link>
              }
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {recentDrafts.map((draft) => (
                <div key={draft._id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">{draft.subject}</p>
                    <p className="text-xs text-slate-500">
                      To: {draft.founderId?.fullName || 'Founder'} ({draft.founderId?.company || 'Startup'}) •{' '}
                      {formatDate(draft.updatedAt)}
                    </p>
                  </div>
                  <OutreachStatusBadge status={draft.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Recent Activity</h2>
            <Link to="/tracker" className="text-xs font-semibold text-blue-600 hover:underline">
              View Tracker
            </Link>
          </div>

          {recentActivity.length === 0 ? (
            <EmptyState
              icon={Mail}
              title="No outreach activity yet"
              description="Your drafts, test emails, and status updates will appear here automatically."
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {recentActivity.map((item) => (
                <div key={item._id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">
                      {item.founderName} • <span className="text-slate-600">{item.company}</span>
                    </p>
                    <p className="truncate text-xs text-slate-500">{item.subject}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <OutreachStatusBadge status={item.status} />
                    <span className="text-[11px] text-slate-400">{formatDate(item.updatedAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
