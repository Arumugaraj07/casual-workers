
import {
  Bot,
  CheckCircle2,
  Send,
  Sparkles,
  User,
  AlertTriangle,
} from 'lucide-react';
import { useState } from 'react';
import JobCard from '../components/JobCard';
import { askAIAssistant } from '../services/api';

const EXAMPLE_PROMPTS = [
  'I need a catering job today in Madurai.',
  'I need a housekeeping job today near Madurai.',
  'Show me warehouse or delivery jobs paying at least 850.',
  'Are there any event helper jobs in Madurai?',
];

export default function AIAssistantPage({
  jobs,
  savedJobIds,
  appliedJobIds,
  onToggleSave,
  onApply,
}) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'ai',
      text: 'Hello! I am your Casual Workers AI Job Assistant. Tell me what kind of short-term or daily-wage job you are looking for, including your city and preferred date.',
      agents: [],
      matches: [],
    },
  ]);

  const handleSend = async (promptText) => {
    const query = (promptText ?? input).trim();
    if (!query || loading) return;

    const userMsg = { id: Date.now(), sender: 'user', text: query };
    setMessages((prev) => [...prev, userMsg]);

    if (!promptText) setInput('');
    setLoading(true);

    try {
      const res = await askAIAssistant(query, jobs);

      const aiMsg = {
        id: Date.now() + 1,
        sender: 'ai',
        text: res.reply,
        agents: res.agents || [],
        matches: res.matches || [],
        source: res.source,
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (error) {
      console.error('AI Assistant Error:', error);

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'ai',
          text: 'Sorry, something went wrong. Please try again.',
          agents: [],
          matches: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">

        {/* Assistant Header */}
        <div className="flex flex-col justify-between gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <Bot className="h-6 w-6" />
            </div>

            <div>
              <h1 className="font-display text-lg font-bold text-slate-900">
                AI Job Assistant (Multi-Agent)
              </h1>

              <p className="text-xs text-slate-500">
                Request Understanding &rarr; Job Search &rarr; Matching &rarr; Verification
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 sm:self-center">
            <Sparkles className="h-3.5 w-3.5" />
            Natural Language Search
          </span>
        </div>

        {/* Example Prompts */}
        <div className="flex flex-wrap gap-2 border-b border-slate-100 bg-slate-50/70 px-5 py-3">
          <span className="self-center text-xs font-medium text-slate-500">
            Try:
          </span>

          {EXAMPLE_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => handleSend(prompt)}
              className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 transition hover:border-indigo-300 hover:text-indigo-700"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Chat Messages */}
        <div className="max-h-[62vh] space-y-6 overflow-y-auto p-5">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'
                }`}
            >
              {msg.sender === 'ai' && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700">
                  <Bot className="h-4 w-4" />
                </div>
              )}

              <div
                className={`max-w-3xl space-y-3 ${msg.sender === 'user' ? 'items-end' : ''
                  }`}
              >
                <div
                  className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${msg.sender === 'user'
                      ? 'bg-indigo-600 text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-800'
                    }`}
                >
                  {msg.text}
                </div>

                {/* Multi-Agent Pipeline Trace */}
                {msg.agents && msg.agents.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {msg.agents.map((ag) => (
                      <div
                        key={ag.name}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50/70 px-2.5 py-1 text-[11px] font-medium text-emerald-800"
                        title={ag.detail}
                      >
                        <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                        <span>{ag.name}:</span>
                        <span className="text-emerald-700">
                          {ag.detail}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Matched Job Cards */}
                {msg.matches && msg.matches.length > 0 && (
                  <div className="grid gap-4 pt-1 md:grid-cols-2">
                    {msg.matches.map((job) => {
                      const isVerified = job.verified !== false;

                      const flags = Array.isArray(job.verificationFlags)
                        ? job.verificationFlags
                        : [];

                      return (
                        <div key={job.id} className="space-y-2">
                          {/* Verification Status */}
                          {isVerified ? (
                            <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
                              <CheckCircle2 className="h-4 w-4" />
                              Verification checks passed
                            </div>
                          ) : (
                            <div className="rounded-lg border border-amber-300 bg-amber-50 p-3">
                              <div className="flex items-center gap-2 text-xs font-bold text-amber-800">
                                <AlertTriangle className="h-4 w-4" />
                                Needs Review — Information incomplete or suspicious
                              </div>

                              {flags.length > 0 && (
                                <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-amber-800">
                                  {flags.map((flag, index) => (
                                    <li key={`${index}-${flag}`}>
                                      {flag}
                                    </li>
                                  ))}
                                </ul>
                              )}

                              {flags.length === 0 && (
                                <p className="mt-2 text-xs text-amber-800">
                                  This listing did not pass all verification checks.
                                </p>
                              )}
                            </div>
                          )}

                          {/* Original Job Card */}
                          <JobCard
                            job={job}
                            isSaved={savedJobIds.includes(job.id)}
                            isApplied={appliedJobIds.includes(job.id)}
                            onToggleSave={onToggleSave}
                            onApply={onApply}
                          />
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {msg.sender === 'user' && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-200 text-slate-700">
                  <User className="h-4 w-4" />
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <Bot className="h-4 w-4 animate-pulse text-indigo-600" />
              Running multi-agent search &amp; verification...
            </div>
          )}
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex gap-2 border-t border-slate-200 p-4"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g., I need a housekeeping job today near Madurai."
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:bg-white"
          />

          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
