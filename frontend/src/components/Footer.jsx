import { Briefcase } from 'lucide-react';
import { JOB_CATEGORIES } from '../data/sampleData';

export default function Footer({ onNavigate, onSelectCategory }) {
  return (
    <footer className="border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2.5 text-white">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600">
                <Briefcase className="h-5 w-5" />
              </div>
              <span className="font-display text-lg font-extrabold">Casual Workers</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              AI-powered job discovery connecting daily-wage workers and short-term job seekers
              with verified local employers.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Platform
            </h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="hover:text-white"
                >
                  Home &amp; Job Search
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('assistant')}
                  className="hover:text-white"
                >
                  AI Job Assistant
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('worker')}
                  className="hover:text-white"
                >
                  Worker Dashboard
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('employer')}
                  className="hover:text-white"
                >
                  Employer Dashboard
                </button>
              </li>
            </ul>
          </div>

          {/* Popular Categories */}
          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Categories
            </h4>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {JOB_CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectCategory(cat.id);
                      onNavigate('home');
                    }}
                    className="text-left hover:text-white"
                  >
                    {cat.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* AI Architecture Note */}
          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Multi-Agent AI
            </h4>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              Powered by Request Understanding, Job Search, Matching, Verification, and
              Notification Agents.
            </p>
            <p className="mt-3 inline-block rounded-lg bg-slate-800 px-3 py-1.5 text-xs text-amber-300">
              Development Mode: Sample listings clearly labelled
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} Casual Workers. All rights reserved.</p>
          <p>Built with React, Tailwind CSS, Django REST Framework &amp; PostgreSQL</p>
        </div>
      </div>
    </footer>
  );
}
