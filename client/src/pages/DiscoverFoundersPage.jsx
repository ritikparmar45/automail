import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Bookmark,
  Building2,
  Compass,
  Filter,
  LayoutGrid,
  List,
  MapPin,
  Plus,
  Search,
  Sparkles,
  Upload,
} from 'lucide-react';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import {
  EmailVerificationBadge,
  MatchScoreBadge,
  RecordTypeBadge,
} from '../components/Badges';
import {
  AddFounderModal,
  AddStartupModal,
  CsvImportModal,
} from '../components/DatabaseModals';
import { getErrorMessage } from '../utils/formatters';

export default function DiscoverFoundersPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [founders, setFounders] = useState([]);
  const [filterOptions, setFilterOptions] = useState({
    industries: [],
    locations: [],
    companySizes: [],
  });
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('cards');

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [industry, setIndustry] = useState('');
  const [location, setLocation] = useState('');
  const [companySize, setCompanySize] = useState('');
  const [skill, setSkill] = useState('');
  const [minMatchScore, setMinMatchScore] = useState('0');
  const [emailStatus, setEmailStatus] = useState('');
  const [recordType, setRecordType] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);
  const [page, setPage] = useState(1);

  const [showAddStartup, setShowAddStartup] = useState(false);
  const [showAddFounder, setShowAddFounder] = useState(false);
  const [showCsvImport, setShowCsvImport] = useState(false);

  useEffect(() => {
    const urlSearch = searchParams.get('search');
    if (urlSearch !== null && urlSearch !== search) {
      setSearch(urlSearch);
      setPage(1);
    }
  }, [searchParams]);

  const fetchFounders = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 9,
      };
      if (search.trim()) params.search = search.trim();
      if (industry) params.industry = industry;
      if (location) params.location = location;
      if (companySize) params.companySize = companySize;
      if (skill.trim()) params.skill = skill.trim();
      if (Number(minMatchScore) > 0) params.minMatchScore = minMatchScore;
      if (emailStatus) params.emailVerificationStatus = emailStatus;
      if (recordType) params.recordType = recordType;
      if (savedOnly) params.savedOnly = 'true';

      const res = await api.get('/founders', { params });
      setFounders(res.data.founders || []);
      setPagination(res.data.pagination || { page: 1, totalPages: 1, total: 0 });
      if (res.data.filterOptions) {
        setFilterOptions(res.data.filterOptions);
      }
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load founders'));
    } finally {
      setLoading(false);
    }
  }, [
    page,
    search,
    industry,
    location,
    companySize,
    skill,
    minMatchScore,
    emailStatus,
    recordType,
    savedOnly,
  ]);

  useEffect(() => {
    fetchFounders();
  }, [fetchFounders]);

  const handleToggleSave = async (founderId) => {
    try {
      const res = await api.post(`/founders/${founderId}/save`);
      setFounders((prev) =>
        prev.map((item) =>
          item._id === founderId ? { ...item, isSaved: res.data.isSaved } : item
        )
      );
      toast.success(res.data.message);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to update shortlist'));
    }
  };

  const resetFilters = () => {
    setSearch('');
    setIndustry('');
    setLocation('');
    setCompanySize('');
    setSkill('');
    setMinMatchScore('0');
    setEmailStatus('');
    setRecordType('');
    setSavedOnly(false);
    setPage(1);
    setSearchParams({});
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Discover Founders</h1>
          <p className="mt-1 text-sm text-slate-500">
            Explore Indian startup founders ranked by weighted match score against your profile.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowCsvImport(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Upload className="h-3.5 w-3.5" />
            Import CSV
          </button>
          <button
            type="button"
            onClick={() => setShowAddStartup(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Building2 className="h-3.5 w-3.5" />
            Add Startup
          </button>
          <button
            type="button"
            onClick={() => setShowAddFounder(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Founder
          </button>
        </div>
      </div>

      {/* Filters Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, company, role..."
              className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <input
            type="text"
            value={skill}
            onChange={(e) => {
              setSkill(e.target.value);
              setPage(1);
            }}
            placeholder="Filter by skill (e.g. React, Python)"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />

          <select
            value={industry}
            onChange={(e) => {
              setIndustry(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          >
            <option value="">All Industries</option>
            {filterOptions.industries.map((ind) => (
              <option key={ind} value={ind}>
                {ind}
              </option>
            ))}
          </select>

          <select
            value={location}
            onChange={(e) => {
              setLocation(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          >
            <option value="">All Locations</option>
            {filterOptions.locations.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>

          <select
            value={companySize}
            onChange={(e) => {
              setCompanySize(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          >
            <option value="">All Company Sizes</option>
            {filterOptions.companySizes.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>

          <select
            value={minMatchScore}
            onChange={(e) => {
              setMinMatchScore(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          >
            <option value="0">Any Match Score</option>
            <option value="25">25%+ Match</option>
            <option value="50">50%+ Match</option>
            <option value="70">70%+ Match</option>
          </select>

          <select
            value={emailStatus}
            onChange={(e) => {
              setEmailStatus(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          >
            <option value="">All Email Statuses</option>
            <option value="verified">Verified Email</option>
            <option value="unverified">Unverified</option>
            <option value="unknown">Email Unknown</option>
          </select>

          <select
            value={recordType}
            onChange={(e) => {
              setRecordType(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          >
            <option value="">All Record Types</option>
            <option value="verified">Verified Public Sources</option>
            <option value="demo">Demo Records</option>
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={savedOnly}
                onChange={(e) => {
                  setSavedOnly(e.target.checked);
                  setPage(1);
                }}
                className="h-4 w-4 rounded border-slate-300 text-blue-600"
              />
              Saved Shortlist Only
            </label>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800"
            >
              <Filter className="h-3.5 w-3.5" />
              Reset Filters
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500">
              {pagination.total} founder{pagination.total === 1 ? '' : 's'}
            </span>
            <div className="inline-flex rounded-lg border border-slate-200 p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                className={`rounded-md p-1.5 ${
                  viewMode === 'cards' ? 'bg-slate-100 text-slate-900' : 'text-slate-400'
                }`}
                title="Cards view"
              >
                <LayoutGrid className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`rounded-md p-1.5 ${
                  viewMode === 'table' ? 'bg-slate-100 text-slate-900' : 'text-slate-400'
                }`}
                title="Table view"
              >
                <List className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <LoadingSpinner label="Calculating founder matches..." />
      ) : founders.length === 0 ? (
        <EmptyState
          icon={Compass}
          title="No matching founders found"
          description="Try adjusting your filters or import additional Indian startup and founder records."
          action={
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Clear All Filters
            </button>
          }
        />
      ) : viewMode === 'cards' ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {founders.map((founder) => (
            <div
              key={founder._id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-slate-300"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Link
                      to={`/founders/${founder._id}`}
                      className="text-base font-semibold text-slate-900 hover:text-blue-600"
                    >
                      {founder.fullName}
                    </Link>
                    <p className="text-xs font-medium text-slate-600">
                      {founder.designation} • {founder.company}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleSave(founder._id)}
                    className={`rounded-lg border p-1.5 transition ${
                      founder.isSaved
                        ? 'border-blue-200 bg-blue-50 text-blue-600'
                        : 'border-slate-200 text-slate-400 hover:text-slate-600'
                    }`}
                    title={founder.isSaved ? 'Saved to shortlist' : 'Save founder'}
                  >
                    <Bookmark className={`h-4 w-4 ${founder.isSaved ? 'fill-current' : ''}`} />
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  <MatchScoreBadge score={founder.matchScore} />
                  <EmailVerificationBadge status={founder.emailVerificationStatus} />
                  <RecordTypeBadge recordType={founder.recordType} />
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Building2 className="h-3.5 w-3.5" />
                    {founder.startup?.industry || 'Startup'}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {founder.startup?.location || 'Unknown'}
                  </span>
                </div>

                {founder.matchReasons?.length > 0 && (
                  <div className="mt-3 rounded-lg bg-slate-50 p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      Why relevant
                    </p>
                    <ul className="mt-1 space-y-1 text-xs text-slate-700">
                      {founder.matchReasons.slice(0, 2).map((reason) => (
                        <li key={reason} className="leading-snug">
                          • {reason}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {founder.skills?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1">
                    {founder.skills.slice(0, 5).map((sk) => (
                      <span
                        key={sk}
                        className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
                <Link
                  to={`/founders/${founder._id}`}
                  className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-center text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  View Profile
                </Link>
                <Link
                  to={`/campaigns?founderId=${founder._id}`}
                  className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Generate Email
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Founder</th>
                <th className="px-4 py-3">Company & Industry</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Match</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {founders.map((founder) => (
                <tr key={founder._id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <Link
                      to={`/founders/${founder._id}`}
                      className="font-semibold text-slate-900 hover:text-blue-600"
                    >
                      {founder.fullName}
                    </Link>
                    <p className="text-xs text-slate-500">{founder.designation}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-800">{founder.company}</p>
                    <p className="text-xs text-slate-500">{founder.startup?.industry || 'Startup'}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {founder.startup?.location || 'Unknown'}
                  </td>
                  <td className="px-4 py-3">
                    <MatchScoreBadge score={founder.matchScore} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col items-start gap-1">
                      <EmailVerificationBadge status={founder.emailVerificationStatus} />
                      <RecordTypeBadge recordType={founder.recordType} />
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleSave(founder._id)}
                        className={`rounded-lg border p-1.5 ${
                          founder.isSaved
                            ? 'border-blue-200 bg-blue-50 text-blue-600'
                            : 'border-slate-200 text-slate-400 hover:text-slate-600'
                        }`}
                      >
                        <Bookmark className={`h-3.5 w-3.5 ${founder.isSaved ? 'fill-current' : ''}`} />
                      </button>
                      <Link
                        to={`/campaigns?founderId=${founder._id}`}
                        className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                      >
                        Generate Email
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3">
          <span className="text-xs text-slate-600">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}

      <AddStartupModal
        open={showAddStartup}
        onClose={() => setShowAddStartup(false)}
        onCreated={fetchFounders}
      />
      <AddFounderModal
        open={showAddFounder}
        onClose={() => setShowAddFounder(false)}
        onCreated={fetchFounders}
      />
      <CsvImportModal
        open={showCsvImport}
        onClose={() => setShowCsvImport(false)}
        onImported={fetchFounders}
      />
    </div>
  );
}
