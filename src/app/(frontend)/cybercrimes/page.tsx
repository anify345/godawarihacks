import { ArrowUpRight, ShieldCheck } from 'lucide-react'
import Link from 'next/link'
import { getVerifiedCybercrimes } from '@/lib/verified-cybercrimes'

export const metadata = { title: 'Verified cybercrimes · Lekha', description: 'Public, source-backed cybercrime summaries reviewed by Lekha staff.' }

export default async function CybercrimeDirectory() {
  const records = await getVerifiedCybercrimes()
  return <main className="mx-auto max-w-6xl px-4 py-12 sm:px-8 sm:py-16">
    <div className="flex flex-wrap items-end justify-between gap-6 border-b border-line pb-8">
      <div>
        <p className="text-sm font-bold text-detail">Public directory</p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-6xl">Verified cybercrimes</h1>
        <p className="mt-4 max-w-xl leading-relaxed text-muted">Browse source-backed incident summaries reviewed and published by Lekha staff. User allegations and private details aren’t shown here.</p>
      </div>
      <Link href="/cybercrimes/report" className="inline-flex min-h-11 items-center whitespace-nowrap rounded-lg bg-action px-4 text-sm font-bold text-action-ink hover:bg-action-hover">Submit a private report</Link>
    </div>
    {records.length ? <ul className="mt-8 grid gap-4 md:grid-cols-2">
      {records.map((record) => <li key={record.id} className="min-w-0 rounded-2xl border border-line bg-panel p-6">
        <p className="flex flex-wrap items-center gap-2 text-sm font-bold text-detail"><ShieldCheck size={16} aria-hidden="true" /> Verified <span aria-hidden="true">·</span> {record.category}</p>
        <h2 className="mt-3 text-xl font-extrabold wrap-anywhere">{record.title}</h2>
        <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-muted wrap-anywhere">{record.summary}</p>
        <a href={record.sourceUrl} rel="noreferrer" className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-detail underline underline-offset-4 wrap-anywhere"><span>Source: {record.sourceName}</span><ArrowUpRight size={16} className="shrink-0" aria-hidden="true" /></a>
      </li>)}
    </ul> : <div className="mt-8 rounded-2xl border border-line bg-panel p-6 sm:p-8">
      <ShieldCheck className="text-detail" size={24} aria-hidden="true" />
      <h2 className="mt-3 text-xl font-extrabold">No verified records published yet</h2>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">Records appear here after staff check a public source and publish a summary. An allegation never appears here automatically.</p>
    </div>}
  </main>
}
