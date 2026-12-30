import {
  Bell,
  Bookmark,
  CheckCircle2,
  ClipboardList,
  IndianRupee,
  MapPin,
  Search,
  Sparkles,
  User,
} from 'lucide-react';
import { useState } from 'react';
import { JOB_CATEGORIES, LOCATIONS } from '../data/sampleData';
import JobCard from '../components/JobCard';

export default function WorkerDashboard({
  workerProfile,
  setWorkerProfile,
  jobs,
  savedJobIds,
  appliedJobIds,
  applications,
  notifications,
  onMarkNotificationRead,
  onToggleSave,
  onApply,
}) {
  const [activeTab, setActiveTab] = useState('search');
  const [searchText, setSearchText] = useState('');
  const [category, setCategory] = useState('All');
  const [location, setLocation] = useState('All Locations');
  const [dateFilter, setDateFilter] = useState('');
  const [minSalary, setMinSalary] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState('All');
  const [editingProfile, setEditingProfile] = useState(false);

  const filteredJobs = jobs.filter((job) => {
    if (category !== 'All' && job.category !== category) return false;
    if (location !== 'All Locations' && job.location.toLowerCase() !== location.toLowerCase()) {
      return false;
    }
    if (dateFilter && job.jobDate !== dateFilter) return false;
    if (minSalary && Number(job.salary) < Number(minSalary)) return false;
    if (availabilityFilter !== 'All' && job.availability !== availabilityFilter) return false;
    if (searchText.trim()) {
      const q = searchText.toLowerCase();
      const hay = `${job.title} ${job.employer} ${job.description} ${job.location}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const recommendedJobs = jobs.filter(
    (job) =>
      workerProfile.skills.includes(job.category) ||
      job.location.toLowerCase() === workerProfile.location.toLowerCase(),
  );

  const savedJobs = jobs.filter((job) => savedJobIds.includes(job.id));
  const unreadCount = notifications.filter((n) => !n.read).length;

  const tabs = [
    { id: 'search', label: 'Search Jobs', icon: Search },
    { id: 'recommended', label: `Recommended (${recommendedJobs.length})`, icon: Sparkles },
    { id: 'saved', label: `Saved (${savedJobs.length})`, icon: Bookmark },
    { id: 'applications', label: `Applications (${applications.length})`, icon: ClipboardList },
    { id: 'notifications', label: `Notifications (${unreadCount})`, icon: Bell },
    { id: 'profile', label: 'Worker Profile', icon: User },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header Summary */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-xl font-bold text-white">
              {workerProfile.name.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display text-2xl font-bold text-slate-900">
                  {workerProfile.name}
                </h1>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  {workerProfile.availability}
                </span>
              </div>
              <p className="mt-0.5 flex flex-wrap items-center gap-3 text-sm text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-indigo-500" />
                  {workerProfile.location}
                </span>
                <span className="inline-flex items-center gap-1">
                  <IndianRupee className="h-3.5 w-3.5 text-emerald-600" />
                  Expected: ₹{workerProfile.expectedSalary}/day
                </span>
                <span>Rating: {workerProfile.rating} ★ ({workerProfile.completedJobs} shifts)</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {workerProfile.skills.map((skill) => (
              <span
                key={skill}
                className="rounded-lg border border-indigo-100 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-6 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                  active
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {/* 1. Search Jobs */}
        {activeTab === 'search' && (
          <div className="space-y-6">
            <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-6">
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Keyword (e.g. banquet, cleaning)..."
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500 lg:col-span-2"
              />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              >
                <option value="All">All Categories</option>
                {JOB_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              >
                {LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                aria-label="Filter by date"
              />
              <div className="flex gap-2">
                <input
                  type="number"
                  value={minSalary}
                  onChange={(e) => setMinSalary(e.target.value)}
                  placeholder="Min ₹/day"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
                <select
                  value={availabilityFilter}
                  onChange={(e) => setAvailabilityFilter(e.target.value)}
                  className="rounded-xl border border-slate-200 px-2 py-2 text-xs outline-none focus:border-indigo-500"
                  aria-label="Availability"
                >
                  <option value="All">Any Time</option>
                  <option value="Immediate">Immediate</option>
                  <option value="Tomorrow">Tomorrow</option>
                  <option value="This Week">This Week</option>
                </select>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredJobs.map((job) => (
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
            {filteredJobs.length === 0 && (
              <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
                No jobs matched your filters. Try adjusting the date, salary, or location.
              </p>
            )}
          </div>
        )}

        {/* 2. Recommended Jobs */}
        {activeTab === 'recommended' && (
          <div>
            <h2 className="font-display mb-4 text-lg font-bold text-slate-900">
              AI-Recommended for Your Skills &amp; Location ({workerProfile.location})
            </h2>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {recommendedJobs.map((job) => (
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
          </div>
        )}

        {/* 3. Saved Jobs */}
        {activeTab === 'saved' && (
          <div>
            <h2 className="font-display mb-4 text-lg font-bold text-slate-900">Saved Jobs</h2>
            {savedJobs.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
                You haven&apos;t saved any jobs yet. Click the bookmark icon on any job card to save
                it for later.
              </p>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {savedJobs.map((job) => (
                  <JobCard
                    key={job.id}
                    job={job}
                    isSaved={true}
                    isApplied={appliedJobIds.includes(job.id)}
                    onToggleSave={onToggleSave}
                    onApply={onApply}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* 4. Application History */}
        {activeTab === 'applications' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="font-display text-lg font-bold text-slate-900">Application History</h2>
            <div className="mt-4 divide-y divide-slate-100">
              {applications.map((app) => (
                <div
                  key={app.id}
                  className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <h3 className="font-semibold text-slate-900">{app.jobTitle}</h3>
                    <p className="text-xs text-slate-500">
                      {app.employer} &bull; Applied on {app.appliedAt}
                    </p>
                    {app.note && <p className="mt-1 text-xs text-slate-600">&ldquo;{app.note}&rdquo;</p>}
                  </div>
                  <span
                    className={`self-start rounded-full px-3 py-1 text-xs font-semibold sm:self-center ${
                      app.status === 'Accepted' || app.status === 'Shortlisted'
                        ? 'bg-emerald-50 text-emerald-700'
                        : app.status === 'Declined'
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {app.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. Job Notifications */}
        {activeTab === 'notifications' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Job Notifications &amp; Alerts
            </h2>
            <div className="mt-4 space-y-3">
              {notifications.map((note) => (
                <div
                  key={note.id}
                  className={`flex items-start justify-between gap-4 rounded-xl border p-4 ${
                    note.read ? 'border-slate-100 bg-slate-50/60' : 'border-indigo-200 bg-indigo-50/50'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900">{note.title}</h3>
                      {!note.read && (
                        <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                          New
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-slate-600">{note.message}</p>
                    <p className="mt-1 text-xs text-slate-400">{note.time}</p>
                  </div>
                  {!note.read && (
                    <button
                      type="button"
                      onClick={() => onMarkNotificationRead(note.id)}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-xs font-semibold text-indigo-700 shadow-xs hover:bg-indigo-50"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Mark Read
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 6. Worker Profile */}
        {activeTab === 'profile' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900">Worker Profile</h2>
              <button
                type="button"
                onClick={() => setEditingProfile(!editingProfile)}
                className="rounded-xl border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                {editingProfile ? 'Done Editing' : 'Edit Profile'}
              </button>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Full Name</label>
                <input
                  type="text"
                  disabled={!editingProfile}
                  value={workerProfile.name}
                  onChange={(e) => setWorkerProfile({ ...workerProfile, name: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm disabled:opacity-80"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Preferred City
                </label>
                <input
                  type="text"
                  disabled={!editingProfile}
                  value={workerProfile.location}
                  onChange={(e) =>
                    setWorkerProfile({ ...workerProfile, location: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm disabled:opacity-80"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Availability
                </label>
                <select
                  disabled={!editingProfile}
                  value={workerProfile.availability}
                  onChange={(e) =>
                    setWorkerProfile({ ...workerProfile, availability: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm disabled:opacity-80"
                >
                  <option value="Immediate">Immediate</option>
                  <option value="Tomorrow">Tomorrow</option>
                  <option value="Weekends Only">Weekends Only</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Expected Daily Salary (₹)
                </label>
                <input
                  type="number"
                  disabled={!editingProfile}
                  value={workerProfile.expectedSalary}
                  onChange={(e) =>
                    setWorkerProfile({ ...workerProfile, expectedSalary: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm disabled:opacity-80"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-600">Bio</label>
                <textarea
                  rows={3}
                  disabled={!editingProfile}
                  value={workerProfile.bio}
                  onChange={(e) => setWorkerProfile({ ...workerProfile, bio: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm disabled:opacity-80"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
