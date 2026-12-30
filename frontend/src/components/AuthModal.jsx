
import { X, User, Building2 } from 'lucide-react';
import { useState } from 'react';
import { supabase } from '../supabaseClient';
import { SAMPLE_EMPLOYER, SAMPLE_WORKER } from '../data/sampleData';

export default function AuthModal({ isOpen, onClose, onLoginSuccess }) {
  const [mode, setMode] = useState('login');
  const [role, setRole] = useState('worker');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [location, setLocation] = useState('Madurai');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please enter your email and password.');
      return;
    }

    if (mode === 'register' && !name.trim()) {
      setError('Please enter your full name or company name.');
      return;
    }

    setLoading(true);

    try {
      let user;

      if (mode === 'register') {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: name.trim(),
              role,
              location,
            },
          },
        });

        if (signUpError) throw signUpError;

        if (!data.session) {
          setError('Registration successful! Please verify your email, then sign in.');
          setMode('login');
          setLoading(false);
          return;
        }

        user = data.user;
      } else {
        const { data, error: loginError } =
          await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
          });

        if (loginError) throw loginError;
        user = data.user;
      }

      const profileData = {
        id: user.id,
        full_name: user.user_metadata?.full_name || name.trim(),
        email: user.email,
        role: user.user_metadata?.role || role,
        location: user.user_metadata?.location || location,
      };

      const { data: profile, error: profileError } = await supabase
        .from('users')
        .upsert(profileData, { onConflict: 'id' })
        .select()
        .single();

      if (profileError) throw profileError;

      onLoginSuccess({
        id: profile.id,
        name: profile.full_name,
        email: profile.email,
        role: profile.role,
        location: profile.location,
      });

      onClose();
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = (demoRole) => {
    onLoginSuccess(
      demoRole === 'worker' ? SAMPLE_WORKER : SAMPLE_EMPLOYER
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          aria-label="Close modal"
        >
          <X className="h-5 w-5" />
        </button>

        <h2 className="font-display text-xl font-bold text-slate-900">
          {mode === 'login' ? 'Sign In to Casual Workers' : 'Create Your Account'}
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Choose your role to access personalized job tools.
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setRole('worker')}
            className={`flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-semibold transition ${role === 'worker' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'
              }`}
          >
            <User className="h-4 w-4" />
            Worker
          </button>

          <button
            type="button"
            onClick={() => setRole('employer')}
            className={`flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-semibold transition ${role === 'employer' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'
              }`}
          >
            <Building2 className="h-4 w-4" />
            Employer
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          {mode === 'register' && (
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {role === 'worker' ? 'Full Name' : 'Company / Employer Name'}
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          {mode === 'register' && (
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Primary City
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          )}

          {error && (
            <p className="text-xs font-medium text-rose-600">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {loading
              ? 'Please wait...'
              : mode === 'login'
                ? 'Sign In'
                : 'Create Account'}
          </button>
        </form>

        <div className="mt-4 border-t border-slate-100 pt-4">
          <p className="mb-2 text-center text-xs font-medium text-slate-500">
            Quick Demo Access (Sample Profiles)
          </p>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleDemoLogin('worker')}
              className="rounded-lg border border-slate-200 bg-slate-50 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Demo Worker
            </button>

            <button
              type="button"
              onClick={() => handleDemoLogin('employer')}
              className="rounded-lg border border-slate-200 bg-slate-50 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Demo Employer
            </button>
          </div>
        </div>

        <p className="mt-4 text-center text-xs text-slate-600">
          {mode === 'login'
            ? "Don't have an account?"
            : 'Already have an account?'}{' '}
          <button
            type="button"
            onClick={() => {
              setMode(mode === 'login' ? 'register' : 'login');
              setError('');
            }}
            className="font-semibold text-indigo-600 hover:underline"
          >
            {mode === 'login' ? 'Register' : 'Sign In'}
          </button>
        </p>
      </div>
    </div>
  );
}
