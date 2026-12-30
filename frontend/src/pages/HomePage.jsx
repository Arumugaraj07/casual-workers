import {
  Bot,
  Briefcase,
  CheckCircle2,
  HardHat,
  MapPin,
  Package,
  Search,
  Sparkles,
  Sprout,
  ShoppingBag,
  Sparkle,
  Truck,
  Utensils,
  Users,
  Home,
} from 'lucide-react';
import { JOB_CATEGORIES, LOCATIONS } from '../data/sampleData';
import JobCard from '../components/JobCard';

const CATEGORY_ICONS = {
  Catering: Utensils,
  Construction: HardHat,
  Agriculture: Sprout,
  'Event Helper': Users,
  Housekeeping: Home,
  Delivery: Truck,
  Retail: ShoppingBag,
  Warehouse: Package,
};

export default function HomePage({
  jobs,
  searchQuery,
  setSearchQuery,
  selectedLocation,
  setSelectedLocation,
  selectedCategory,
  setSelectedCategory,
  savedJobIds,
  appliedJobIds,
  onToggleSave,
  onApply,
  onNavigate,
}) {
  const filteredJobs = jobs.filter((job) => {
    if (selectedCategory && selectedCategory !== 'All' && job.category !== selectedCategory) {
      return false;
    }
    if (
      selectedLocation &&
      selectedLocation !== 'All Locations' &&
      job.location.toLowerCase() !== selectedLocation.toLowerCase()
    ) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const hay = `${job.title} ${job.employer} ${job.category} ${job.location} ${job.description}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const featuredJobs =
    selectedCategory === 'All' && selectedLocation === 'All Locations' && !searchQuery.trim()
      ? filteredJobs.filter((j) => j.featured)
      : filteredJobs;

  const displayJobs = featuredJobs.length > 0 ? featuredJobs : filteredJobs;

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-950 via-indigo-900 to-blue-900 py-16 text-white sm:py-24">
        <div className="pointer-events-none absolute inset-0 opacity-20">
          <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-indigo-400 blur-3xl" />
          <div className="absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-sky-400 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-800/50 px-3.5 py-1.5 text-xs font-semibold text-indigo-200 backdrop-blur-xs">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              AI-Powered Daily-Wage &amp; Short-Term Job Discovery
            </div>
            <h1 className="font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Find Your Next Opportunity
            </h1>
            <p className="mt-4 text-base text-indigo-100 sm:text-lg">
              Connect with verified local employers for same-day catering, housekeeping, warehouse,
              delivery, and event shifts. Search manually or ask our AI Job Assistant.
            </p>
          </div>

          {/* Search Bar + Location Selector + Category Selector */}
          <div className="mx-auto mt-10 max-w-5xl rounded-2xl border border-white/15 bg-white p-3 text-slate-900 shadow-2xl">
            <div className="grid gap-3 md:grid-cols-12">
              {/* Keyword Search */}
              <div className="relative md:col-span-5">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search job title, skill, or employer..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-3 text-sm outline-none transition focus:border-indigo-500 focus:bg-white"
                />
              </div>

              {/* Location Selector */}
              <div className="relative md:col-span-3">
                <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <select
                  value={selectedLocation}
                  onChange={(e) => setSelectedLocation(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-8 text-sm font-medium outline-none transition focus:border-indigo-500 focus:bg-white"
                  aria-label="Select Location"
                >
                  {LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>

              {/* Category Selector */}
              <div className="relative md:col-span-2">
                <Briefcase className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-6 text-sm font-medium outline-none transition focus:border-indigo-500 focus:bg-white"
                  aria-label="Select Job Category"
                >
                  <option value="All">All Categories</option>
                  {JOB_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* AI Shortcut Button */}
              <div className="md:col-span-2">
                <button
                  type="button"
                  onClick={() => onNavigate('assistant')}
                  className="flex h-full w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700"
                >
                  <Bot className="h-4 w-4" />
                  Ask AI
                </button>
              </div>
            </div>
          </div>

          {/* Quick Example Prompt Banner */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs text-indigo-200">
            <span>Try asking AI:</span>
            <button
              type="button"
              onClick={() => onNavigate('assistant')}
              className="rounded-full border border-indigo-400/30 bg-indigo-800/60 px-3 py-1 font-medium text-white transition hover:bg-indigo-700"
            >
              &ldquo;I need a catering job today in Madurai.&rdquo;
            </button>
            <button
              type="button"
              onClick={() => onNavigate('assistant')}
              className="rounded-full border border-indigo-400/30 bg-indigo-800/60 px-3 py-1 font-medium text-white transition hover:bg-indigo-700"
            >
              &ldquo;I need a housekeeping job today near Madurai.&rdquo;
            </button>
          </div>
        </div>
      </section>

      {/* Popular Job Categories */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              Popular Job Categories
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Browse daily-wage and short-term opportunities across 8 high-demand sectors.
            </p>
          </div>
          {selectedCategory !== 'All' && (
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className="self-start rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Clear Category Filter
            </button>
          )}
        </div>

        <div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {JOB_CATEGORIES.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.id] || Briefcase;
            const count = jobs.filter((j) => j.category === cat.id).length;
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(active ? 'All' : cat.id)}
                className={`flex flex-col items-start rounded-2xl border p-4 text-left transition-all ${
                  active
                    ? 'border-indigo-500 bg-indigo-50/70 ring-2 ring-indigo-200'
                    : 'border-slate-200 bg-white hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-sm'
                }`}
              >
                <div className={`rounded-xl border p-2.5 ${cat.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-display mt-3 text-base font-bold text-slate-900">
                  {cat.label}
                </h3>
                <p className="mt-1 text-xs text-slate-500">{cat.description}</p>
                <span className="mt-3 text-xs font-semibold text-indigo-600">
                  {count} sample {count === 1 ? 'listing' : 'listings'}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured Jobs */}
      <section className="border-y border-slate-200/80 bg-slate-100/60 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-600">
                <Sparkle className="h-3.5 w-3.5" />
                {selectedCategory === 'All' && selectedLocation === 'All Locations' && !searchQuery
                  ? 'Featured Shifts'
                  : 'Matching Jobs'}
              </div>
              <h2 className="font-display mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
                {selectedCategory === 'All' && selectedLocation === 'All Locations' && !searchQuery
                  ? 'Featured Daily-Wage Opportunities'
                  : `Showing ${displayJobs.length} Job${displayJobs.length === 1 ? '' : 's'}`}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('worker')}
              className="self-start rounded-xl border border-indigo-200 bg-white px-4 py-2 text-sm font-semibold text-indigo-700 shadow-xs transition hover:bg-indigo-50"
            >
              Open Full Job Search &rarr;
            </button>
          </div>

          {displayJobs.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <p className="font-display text-lg font-semibold text-slate-800">
                No sample jobs match your current filters.
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Try clearing your filters or ask our AI Job Assistant for flexible matches.
              </p>
              <div className="mt-4 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedLocation('All Locations');
                    setSelectedCategory('All');
                  }}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Reset Filters
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('assistant')}
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Ask AI Assistant
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {displayJobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  isSaved={savedJobIds.includes(job.id)}
                  isApplied={appliedJobIds.includes(job.id)}
                  onToggleSave={onToggleSave}
                  onApply={onApply}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* How It Works Section */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            How Casual Workers Works
          </h2>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Simple, fast, and transparent — designed for workers and local employers.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Bot className="h-6 w-6" />
            </div>
            <h3 className="font-display mt-4 text-lg font-bold text-slate-900">
              1. Tell AI What You Need
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Type naturally like &ldquo;I need a catering job today in Madurai&rdquo; or use simple
              location and category filters.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h3 className="font-display mt-4 text-lg font-bold text-slate-900">
              2. AI Matches &amp; Verifies
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Our multi-agent system ranks relevant shifts by salary, distance, and date while
              flagging incomplete listings.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Briefcase className="h-6 w-6" />
            </div>
            <h3 className="font-display mt-4 text-lg font-bold text-slate-900">
              3. Apply &amp; Get Hired Fast
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Apply in one tap, track application status in your Worker Dashboard, and receive
              instant job alerts.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
