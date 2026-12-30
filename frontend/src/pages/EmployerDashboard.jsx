
import {
  AlertTriangle,
  Building2,
  ClipboardCheck,
  MessageSquare,
  PlusCircle,
  ShieldCheck,
  Trash2,
  Briefcase,
} from 'lucide-react';
import { useState } from 'react';
import { JOB_CATEGORIES, LOCATIONS, TODAY_ISO } from '../data/sampleData';

function verifyJobListingDraft(draft) {
  const flags = [];

  if (!draft.title || draft.title.trim().length < 5) {
    flags.push('Job title is too short or missing.');
  }

  if (!draft.salary || Number(draft.salary) < 250) {
    flags.push('Daily salary appears unusually low (< ₹250/day).');
  }

  if (Number(draft.salary) > 10000) {
    flags.push('Daily salary exceeds typical casual-work range (> ₹10,000/day); flagged for review.');
  }

  if (!draft.workingHours || !draft.workingHours.trim()) {
    flags.push('Working hours must be specified.');
  }

  if (!draft.description || draft.description.trim().length < 20) {
    flags.push('Description is incomplete (please provide at least 20 characters).');
  }

  return flags;
}

export default function EmployerDashboard({
  employerProfile,
  jobs,
  onAddJob,
  onDeleteJob,
  applications,
  onUpdateApplicationStatus,
  enquiries,
  onReplyEnquiry,
}) {
  const [activeTab, setActiveTab] = useState('post');
  const [replyText, setReplyText] = useState({});
  const [postSuccess, setPostSuccess] = useState('');
  const [postError, setPostError] = useState('');
  const [isPosting, setIsPosting] = useState(false);

  const [newJob, setNewJob] = useState({
    title: '',
    category: 'Catering',
    location: 'Madurai',
    salary: '850',
    workingHours: '8:00 AM - 4:00 PM',
    jobDate: TODAY_ISO,
    availability: 'Immediate',
    description: '',
  });

  const verificationFlags = verifyJobListingDraft(newJob);

  // Save job to Supabase through App.jsx
  const handleCreateJob = async (e) => {
    e.preventDefault();

    setIsPosting(true);
    setPostError('');
    setPostSuccess('');

    try {
      const created = {
        title: newJob.title.trim(),
        employer: employerProfile.name,
        category: newJob.category,
        location: newJob.location,
        salary: Number(newJob.salary),
        salaryUnit: 'day',
        workingHours: newJob.workingHours.trim(),
        jobDate: newJob.jobDate,
        availability: newJob.availability,
        description: newJob.description.trim(),
        verified: verificationFlags.length === 0,
        verificationFlags,
        featured: false,
        isSample: false,
      };

      await onAddJob(created);

      setPostSuccess(
        verificationFlags.length === 0
          ? 'Job posted successfully!'
          : 'Job posted and flagged for review by Verification Agent.',
      );

      setNewJob({
        ...newJob,
        title: '',
        description: '',
      });

      setTimeout(() => setPostSuccess(''), 4000);
    } catch (error) {
      console.error('Job posting error:', error);

      setPostError(
        error.message || 'Unable to post job. Please try again.',
      );
    } finally {
      setIsPosting(false);
    }
  };

  const tabs = [
    { id: 'post', label: 'Post a New Job', icon: PlusCircle },
    { id: 'listings', label: `Manage Listings (${jobs.length})`, icon: Briefcase },
    { id: 'applications', label: `Applications (${applications.length})`, icon: ClipboardCheck },
    { id: 'enquiries', label: `Worker Enquiries (${enquiries.length})`, icon: MessageSquare },
    { id: 'profile', label: 'Employer Profile', icon: Building2 },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-2xl font-bold text-slate-900">
                {employerProfile.name}
              </h1>

              {employerProfile.verified && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Verified Employer
                </span>
              )}
            </div>

            <p className="mt-1 text-sm text-slate-600">
              Contact: {employerProfile.contactPerson} &bull; {employerProfile.location}
            </p>
          </div>

          <div className="flex gap-4 text-center">
            <div className="rounded-xl bg-slate-50 px-4 py-2">
              <span className="font-display block text-lg font-bold text-indigo-700">
                {jobs.length}
              </span>
              <span className="text-xs text-slate-500">Active Jobs</span>
            </div>

            <div className="rounded-xl bg-slate-50 px-4 py-2">
              <span className="font-display block text-lg font-bold text-emerald-700">
                {applications.length}
              </span>
              <span className="text-xs text-slate-500">Applicants</span>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${active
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
        {/* 1. Post a New Job */}
        {activeTab === 'post' && (
          <div className="grid gap-6 lg:grid-cols-3">
            <form
              onSubmit={handleCreateJob}
              className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2"
            >
              <h2 className="font-display text-lg font-bold text-slate-900">
                Post a Short-Term or Daily-Wage Job
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Job Title
                  </label>

                  <input
                    type="text"
                    required
                    value={newJob.title}
                    onChange={(e) => setNewJob({ ...newJob, title: e.target.value })}
                    placeholder="e.g., Banquet Catering Server"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Category
                  </label>

                  <select
                    value={newJob.category}
                    onChange={(e) => setNewJob({ ...newJob, category: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                  >
                    {JOB_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Location
                  </label>

                  <select
                    value={newJob.location}
                    onChange={(e) => setNewJob({ ...newJob, location: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                  >
                    {LOCATIONS.filter((l) => l !== 'All Locations').map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Daily Salary (₹)
                  </label>

                  <input
                    type="number"
                    required
                    value={newJob.salary}
                    onChange={(e) => setNewJob({ ...newJob, salary: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Working Hours
                  </label>

                  <input
                    type="text"
                    required
                    value={newJob.workingHours}
                    onChange={(e) => setNewJob({ ...newJob, workingHours: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Job Date
                  </label>

                  <input
                    type="date"
                    required
                    value={newJob.jobDate}
                    onChange={(e) => setNewJob({ ...newJob, jobDate: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Availability
                  </label>

                  <select
                    value={newJob.availability}
                    onChange={(e) => setNewJob({ ...newJob, availability: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                  >
                    <option value="Immediate">Immediate</option>
                    <option value="Tomorrow">Tomorrow</option>
                    <option value="This Week">This Week</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Job Description
                  </label>

                  <textarea
                    rows={3}
                    required
                    value={newJob.description}
                    onChange={(e) => setNewJob({ ...newJob, description: e.target.value })}
                    placeholder="Describe duties, reporting landmark, meals/transport provided..."
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {postSuccess && (
                <div className="rounded-xl bg-emerald-50 p-3 text-sm font-medium text-emerald-700">
                  {postSuccess}
                </div>
              )}

              {postError && (
                <div className="rounded-xl bg-rose-50 p-3 text-sm font-medium text-rose-700">
                  {postError}
                </div>
              )}

              <button
                type="submit"
                disabled={isPosting}
                className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isPosting ? 'Publishing...' : 'Publish Job Listing'}
              </button>
            </form>

            {/* Live Verification Agent Panel */}
            <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-indigo-600" />

                <h3 className="font-display text-base font-bold text-slate-900">
                  Verification Agent Check
                </h3>
              </div>

              <p className="mt-1 text-xs text-slate-500">
                Automatically checks listings for completeness and fair wage ranges before
                publishing.
              </p>

              {verificationFlags.length === 0 ? (
                <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-medium text-emerald-800">
                  All required fields look complete and verified!
                </div>
              ) : (
                <ul className="mt-4 space-y-2">
                  {verificationFlags.map((flag) => (
                    <li
                      key={flag}
                      className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800"
                    >
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                      <span>{flag}</span>
                    </li>
                  ))}
                </ul>
              )}
            </aside>
          </div>
        )}

        {/* 2. Manage Listings */}
        {activeTab === 'listings' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Manage Job Listings
            </h2>

            <div className="mt-4 divide-y divide-slate-100">
              {jobs.map((job) => (
                <div
                  key={job.id}
                  className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-slate-900">{job.title}</h3>

                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${job.verified
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                          }`}
                      >
                        {job.verified ? 'Verified' : 'Flagged for Review'}
                      </span>
                    </div>

                    <p className="text-xs text-slate-500">
                      {job.category} &bull; {job.location} &bull; ₹{job.salary}/day &bull;{' '}
                      {job.jobDate}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeleteJob(job.id)}
                    className="inline-flex items-center gap-1.5 self-start rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 sm:self-center"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. View Applications */}
        {activeTab === 'applications' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Worker Applications
            </h2>

            <div className="mt-4 divide-y divide-slate-100">
              {applications.map((app) => (
                <div
                  key={app.id}
                  className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <h3 className="font-semibold text-slate-900">
                      {app.workerName || 'Worker Applicant'} &mdash;{' '}
                      <span className="text-indigo-700">{app.jobTitle}</span>
                    </h3>

                    <p className="text-xs text-slate-500">
                      Location: {app.workerLocation || 'Madurai'} &bull; Applied {app.appliedAt}
                    </p>

                    {app.note && (
                      <p className="mt-1 text-xs text-slate-600">
                        &ldquo;{app.note}&rdquo;
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                      {app.status}
                    </span>

                    <button
                      type="button"
                      onClick={() => onUpdateApplicationStatus(app.id, 'Accepted')}
                      className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      Accept
                    </button>

                    <button
                      type="button"
                      onClick={() => onUpdateApplicationStatus(app.id, 'Declined')}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                    >
                      Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. Manage Worker Enquiries */}
        {activeTab === 'enquiries' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Worker Enquiries
            </h2>

            <div className="mt-4 space-y-4">
              {enquiries.map((enq) => (
                <div key={enq.id} className="rounded-xl border border-slate-200 p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900">
                      {enq.workerName} &bull;{' '}
                      <span className="font-medium text-indigo-600">{enq.jobTitle}</span>
                    </h3>

                    <span className="text-xs text-slate-400">{enq.createdAt}</span>
                  </div>

                  <p className="mt-2 text-sm text-slate-700">{enq.message}</p>

                  {enq.reply ? (
                    <div className="mt-3 rounded-lg bg-emerald-50 p-3 text-xs text-emerald-800">
                      <strong>Your Reply:</strong> {enq.reply}
                    </div>
                  ) : (
                    <div className="mt-3 flex gap-2">
                      <input
                        type="text"
                        value={replyText[enq.id] || ''}
                        onChange={(e) =>
                          setReplyText({ ...replyText, [enq.id]: e.target.value })
                        }
                        placeholder="Write a quick reply to the worker..."
                        className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs outline-none focus:border-indigo-500"
                      />

                      <button
                        type="button"
                        onClick={() => {
                          if (replyText[enq.id]?.trim()) {
                            onReplyEnquiry(enq.id, replyText[enq.id].trim());
                            setReplyText({ ...replyText, [enq.id]: '' });
                          }
                        }}
                        className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                      >
                        Send Reply
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. Employer Profile */}
        {activeTab === 'profile' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Employer Profile
            </h2>

            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-slate-50 p-4">
                <dt className="text-xs font-semibold text-slate-500">Organization Name</dt>
                <dd className="mt-1 text-sm font-bold text-slate-900">
                  {employerProfile.name}
                </dd>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <dt className="text-xs font-semibold text-slate-500">Contact Person</dt>
                <dd className="mt-1 text-sm font-bold text-slate-900">
                  {employerProfile.contactPerson}
                </dd>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <dt className="text-xs font-semibold text-slate-500">Location</dt>
                <dd className="mt-1 text-sm font-bold text-slate-900">
                  {employerProfile.location}
                </dd>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <dt className="text-xs font-semibold text-slate-500">Contact Email</dt>
                <dd className="mt-1 text-sm font-bold text-slate-900">
                  {employerProfile.email}
                </dd>
              </div>

              <div className="rounded-xl bg-slate-50 p-4 sm:col-span-2">
                <dt className="text-xs font-semibold text-slate-500">About</dt>
                <dd className="mt-1 text-sm text-slate-700">
                  {employerProfile.about}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </div>
    </div>
  );
}
