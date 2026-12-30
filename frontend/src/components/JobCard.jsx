import {
  Bookmark,
  Calendar,
  CheckCircle2,
  Clock,
  IndianRupee,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  Building2,
} from 'lucide-react';
import { TODAY_ISO } from '../data/sampleData';

export default function JobCard({
  job,
  isSaved = false,
  isApplied = false,
  onToggleSave,
  onApply,
}) {
  const isToday = job.jobDate === TODAY_ISO;

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md">
      <div>
        {/* Top Row: Category, Sample Badge & Save */}
        <div className="mb-3 flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
              {job.category}
            </span>
            {isToday && (
              <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                Today
              </span>
            )}
            {job.isSample && (
              <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">
                Sample Data
              </span>
            )}
          </div>

          {onToggleSave && (
            <button
              type="button"
              onClick={() => onToggleSave(job.id)}
              className={`rounded-lg p-2 transition ${
                isSaved
                  ? 'bg-amber-50 text-amber-600'
                  : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600'
              }`}
              aria-label={isSaved ? 'Remove from saved jobs' : 'Save job'}
              title={isSaved ? 'Saved' : 'Save job'}
            >
              <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-amber-500' : ''}`} />
            </button>
          )}
        </div>

        {/* Job Title & Employer */}
        <h3 className="font-display text-lg font-bold text-slate-900 group-hover:text-indigo-700">
          {job.title}
        </h3>

        <div className="mt-1 flex items-center gap-1.5 text-sm font-medium text-slate-600">
          <Building2 className="h-4 w-4 shrink-0 text-slate-400" />
          <span>{job.employer}</span>
          {job.verified ? (
            <span
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600"
              title="Verified by Verification Agent"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Verified
            </span>
          ) : (
            <span
              className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600"
              title="Flagged for review by Verification Agent"
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              Review
            </span>
          )}
        </div>

        {/* Key Metadata Grid */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-indigo-500" />
            <span className="truncate font-medium">{job.location}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <IndianRupee className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
            <span className="font-bold text-slate-900">
              ₹{job.salary} / {job.salaryUnit || 'day'}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 shrink-0 text-sky-500" />
            <span className="truncate">{job.workingHours}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-amber-500" />
            <span>{isToday ? `Today (${job.jobDate})` : job.jobDate}</span>
          </div>
        </div>

        {/* Description */}
        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-600">
          {job.description}
        </p>
      </div>

      {/* Action Footer */}
      <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <span className="text-xs font-medium text-slate-500">
          Availability: <strong className="text-slate-700">{job.availability || 'Immediate'}</strong>
        </span>
        {onApply && (
          <button
            type="button"
            disabled={isApplied}
            onClick={() => onApply(job)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              isApplied
                ? 'cursor-default bg-emerald-50 text-emerald-700'
                : 'bg-indigo-600 text-white shadow-xs hover:bg-indigo-700'
            }`}
          >
            {isApplied ? (
              <>
                <CheckCircle2 className="h-4 w-4" />
                Applied
              </>
            ) : (
              'Apply Now'
            )}
          </button>
        )}
      </div>
    </article>
  );
}
