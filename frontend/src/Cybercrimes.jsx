import { useState } from 'react';
import { ArrowLeft, ArrowUpRight, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { categories, useStore } from './case-data';
import { useTheme } from './theme';

const inputCls = 'min-h-11 w-full rounded-lg border border-control-line bg-raised px-3 py-2 text-ink';

export function CybercrimeDirectory() {
  const { mode } = useTheme();
  return (
    <main className={`min-h-screen border-t-[108px] bg-paper ${mode === 'light' ? 'border-paper' : 'border-[#20291f]'}`}>
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-8 sm:py-16">
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-line pb-8">
          <div>
            <p className="text-sm font-bold text-detail">Public directory</p>
            <h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-6xl">Verified cybercrimes</h1>
            <p className="mt-4 max-w-xl leading-relaxed text-muted">
              Browse source-backed incident summaries reviewed and published by Lekha staff. User allegations and private details aren’t shown here.
            </p>
          </div>
          <Link
            to="/cybercrimes/report"
            className="inline-flex min-h-11 items-center whitespace-nowrap rounded-lg bg-action px-4 text-sm font-bold text-action-ink hover:bg-action-hover"
          >
            Submit a private report
          </Link>
        </div>

        <div className="mt-8 rounded-2xl border border-line bg-panel p-6 sm:p-8">
          <ShieldCheck className="text-detail" size={24} aria-hidden="true" />
          <h2 className="mt-3 text-xl font-extrabold">No verified records published yet</h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
            Records appear here after staff check a public source and publish a summary. An allegation never appears here automatically.
          </p>
          <a
            href="https://cyberbureau.nepalpolice.gov.np/"
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-detail underline underline-offset-4"
          >
            <span>Nepal Police Cyber Bureau</span>
            <ArrowUpRight size={16} />
          </a>
        </div>
      </div>
    </main>
  );
}

export function CybercrimeReport() {
  const { submitAllegation } = useStore();
  const { mode } = useTheme();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [consent, setConsent] = useState(false);
  const [submitted, setSubmitted] = useState(null);
  const [error, setError] = useState('');

  function onSubmit(e) {
    e.preventDefault();
    setError('');
    if (title.trim().length < 5) {
      setError('Enter a report title of at least 5 characters.');
      return;
    }
    if (description.trim().length < 20) {
      setError('Describe what happened in at least 20 characters.');
      return;
    }
    if (!consent) {
      setError('Please confirm that you understand this is a local demo submission.');
      return;
    }
    const rec = submitAllegation({ title: title.trim(), category, description: description.trim() });
    setSubmitted(rec);
  }

  return (
    <main className={`min-h-screen border-t-[108px] bg-paper ${mode === 'light' ? 'border-paper' : 'border-[#20291f]'}`}>
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-8 sm:py-16">
        <Link to="/cybercrimes" className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-detail">
          <ArrowLeft size={16} /> Back to directory
        </Link>
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">Submit a private report</h1>
        <p className="mt-3 mb-7 max-w-xl leading-relaxed text-muted">
          Frontend demo only. Reports submitted here remain in this browser tab’s local session and are not sent to any server or law enforcement agency.
        </p>

        {submitted ? (
          <div role="status" className="rounded-xl border border-line bg-selected p-5 font-bold text-selected-ink">
            Report saved locally as {submitted.id}. It is never published automatically.
          </div>
        ) : (
          <form onSubmit={onSubmit} className="grid gap-5 rounded-2xl border border-line bg-panel p-5 sm:p-8">
            <label className="grid gap-2 text-sm font-bold">
              Report title
              <input className={inputCls} required minLength={5} maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} />
            </label>
            <label className="grid gap-2 text-sm font-bold">
              Category
              <select className={inputCls} required value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="">Select a category</option>
                {categories.map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </label>
            <label className="grid gap-2 text-sm font-bold">
              What happened?
              <textarea
                className={inputCls}
                required
                rows={6}
                minLength={20}
                maxLength={2000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                aria-describedby="report-guidance"
              />
              <span id="report-guidance" className="font-medium text-muted">
                20–2,000 characters. Describe what you observed without including names, account numbers, passwords, or private evidence.
              </span>
            </label>
            <label className="flex min-h-11 items-center gap-3 text-sm font-bold">
              <input
                className="size-4 shrink-0 accent-detail"
                type="checkbox"
                required
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
              />
              I understand this goes to the local Lekha demo, not to the police.
            </label>
            {error && (
              <p role="alert" className="text-sm font-bold text-danger">
                {error}
              </p>
            )}
            <button
              type="submit"
              className="min-h-11 w-fit whitespace-nowrap rounded-lg bg-action px-4 font-bold text-action-ink hover:bg-action-hover"
            >
              Submit private report
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
