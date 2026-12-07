import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Compass,
  FileText,
  Mail,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

const FEATURES = [
  {
    icon: FileText,
    title: 'PDF Resume Parsing',
    description:
      'Upload your resume in PDF format to extract education, skills, and projects automatically. Review and edit every field before saving.',
  },
  {
    icon: Compass,
    title: 'Indian Startup Discovery',
    description:
      'Explore verifiable Indian startups and founders with industry, location, and company-size filters plus bulk CSV import.',
  },
  {
    icon: Sparkles,
    title: 'Weighted Match Scoring',
    description:
      'Score founders from 0–100% across skills (40%), industry (25%), experience (15%), interests (10%), and preferred location (10%).',
  },
  {
    icon: Bot,
    title: 'Local AI + Template Fallback',
    description:
      'Generate natural, grounded cold emails using local Ollama models or a deterministic template fallback—no paid API keys required.',
  },
  {
    icon: ShieldCheck,
    title: 'Safe Test-Email Guardrail',
    description:
      'Preview SMTP test emails strictly to your own verified inbox. Real founders are never emailed automatically.',
  },
  {
    icon: Mail,
    title: '7-Stage Outreach Tracker',
    description:
      'Organize drafts, ready-to-send emails, test sends, follow-ups, and notes in one clean outreach pipeline.',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Build your candidate profile',
    detail:
      'Upload a PDF resume or enter your skills, projects, preferred roles, and target Indian cities.',
  },
  {
    step: '02',
    title: 'Discover & shortlist founders',
    detail:
      'Review ranked startup founders with transparent match explanations and source verification badges.',
  },
  {
    step: '03',
    title: 'Craft & track personalized outreach',
    detail:
      'Generate tailored cold emails, edit freely, send safe test previews to yourself, and track every stage.',
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white shadow-xs">
              <Send className="h-4 w-4" />
            </div>
            <div>
              <span className="text-sm font-bold tracking-tight text-slate-900">
                FounderReach
              </span>
              <span className="ml-1 rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700">
                AI
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
            <a href="#features" className="hover:text-slate-900">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-slate-900">
              How It Works
            </a>
            <a href="#safety" className="hover:text-slate-900">
              Data & Safety
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              to="/login"
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Get Started
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-6 lg:pt-20">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              <Sparkles className="h-3.5 w-3.5" />
              Built for Indian Startup Job Seekers
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
              Connect with Indian startup founders through{' '}
              <span className="text-blue-600">relevant, grounded outreach</span>
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
              FounderReach AI matches your resume skills and projects against Indian startup
              founders, explains why each match makes sense, and drafts natural cold emails using
              free local AI or grounded templates.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700"
              >
                Create Free Account
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Sign In to Workspace
              </Link>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Zero paid AI API keys required
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Verified vs. demo source badges
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                No automatic sending to founders
              </span>
            </div>
          </div>

          {/* Sample UI Preview Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Sample Match Preview
                </span>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                  87% Match
                </span>
              </div>

              <div className="mt-4">
                <p className="text-base font-semibold text-slate-900">Aarav Kulkarni (Demo)</p>
                <p className="text-xs text-slate-500">
                  Co-founder & CTO • StackNest Labs • Bengaluru • SaaS
                </p>
              </div>

              <div className="mt-4 space-y-2 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-600">
                <p className="font-semibold text-slate-800">Why this founder is relevant:</p>
                <p>• Your React, Node.js, and MongoDB skills align with StackNest Labs.</p>
                <p>• Operates in SaaS, matching your stated interests.</p>
                <p>• Based in Bengaluru, matching your preferred location.</p>
              </div>

              <div className="mt-4 rounded-xl border border-slate-200 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-800">AI Cold Email Draft</span>
                  <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700">
                    Ollama / Template
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-500 leading-relaxed">
                  “Hi Aarav, I’m a B.Tech CSE student working with React and Node.js. I recently
                  built a workflow dashboard and noticed StackNest Labs is building developer tools
                  in Bengaluru…”
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-t border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Everything you need for thoughtful founder outreach
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Built end-to-end with React, Express, MongoDB, PDF resume parsing, and local AI.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="rounded-xl border border-slate-200 bg-slate-50/50 p-6"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-slate-900">{feat.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {feat.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="border-t border-slate-200 bg-slate-50 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">How it works</h2>
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                <span className="text-xs font-bold text-blue-600">STEP {item.step}</span>
                <h3 className="mt-2 text-base font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Safety & CTA Footer */}
      <section id="safety" className="border-t border-slate-200 bg-white py-14">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 sm:px-6 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <ShieldCheck className="h-5 w-5 text-blue-600" />
              Responsible Outreach & Data Honesty
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              FounderReach AI never invents resume facts, never fabricates founder email addresses,
              and sends test emails strictly to your own verified address.
            </p>
          </div>
          <Link
            to="/register"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Start Using FounderReach AI
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
