import { CheckCircle2, HelpCircle, ShieldAlert, Sparkles } from 'lucide-react';

export function EmailVerificationBadge({ status }) {
  if (status === 'verified') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200">
        <CheckCircle2 className="h-3 w-3" />
        Verified Email
      </span>
    );
  }
  if (status === 'unverified') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700 ring-1 ring-amber-200">
        <ShieldAlert className="h-3 w-3" />
        Unverified
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 ring-1 ring-slate-200">
      <HelpCircle className="h-3 w-3" />
      Email Unknown
    </span>
  );
}

export function RecordTypeBadge({ recordType }) {
  if (recordType === 'demo') {
    return (
      <span className="inline-flex items-center rounded-full bg-purple-50 px-2 py-0.5 text-xs font-medium text-purple-700 ring-1 ring-purple-200">
        Demo Record
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700 ring-1 ring-blue-200">
      Verified Source
    </span>
  );
}

export function MatchScoreBadge({ score }) {
  const numeric = Number(score) || 0;
  let colorClass = 'bg-slate-100 text-slate-700 ring-slate-200';
  if (numeric >= 70) {
    colorClass = 'bg-emerald-50 text-emerald-700 ring-emerald-200';
  } else if (numeric >= 40) {
    colorClass = 'bg-blue-50 text-blue-700 ring-blue-200';
  } else if (numeric > 0) {
    colorClass = 'bg-amber-50 text-amber-700 ring-amber-200';
  }

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${colorClass}`}
    >
      <Sparkles className="h-3 w-3" />
      {numeric}% Match
    </span>
  );
}

export function OutreachStatusBadge({ status }) {
  const styles = {
    Draft: 'bg-slate-100 text-slate-700 ring-slate-200',
    'Ready to Send': 'bg-indigo-50 text-indigo-700 ring-indigo-200',
    'Test Sent': 'bg-sky-50 text-sky-700 ring-sky-200',
    Sent: 'bg-blue-50 text-blue-700 ring-blue-200',
    Replied: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    'Follow-up': 'bg-amber-50 text-amber-700 ring-amber-200',
    Closed: 'bg-zinc-100 text-zinc-600 ring-zinc-200',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${
        styles[status] || styles.Draft
      }`}
    >
      {status}
    </span>
  );
}
