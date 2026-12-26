'use client'

import { useActionState, useState } from 'react'
import { crimeCategories } from '@/lib/cybercrime-fields'
import { submitAllegation, type ReportResult } from './actions'

const initial: ReportResult = { status: 'idle', message: '' }
const input = 'min-h-11 w-full rounded-lg border border-control-line bg-raised px-3 py-2 text-ink'

export default function ReportForm() {
  const [result, action, pending] = useActionState(submitAllegation, initial)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('')
  const [description, setDescription] = useState('')
  const [consent, setConsent] = useState(false)
  return <>
    {result.status === 'success' ? <p role="status" className="rounded-xl border border-line bg-selected p-5 font-bold text-selected-ink">{result.message}</p> :
      <form action={action} aria-busy={pending} className="grid gap-5 rounded-2xl border border-line bg-panel p-5 sm:p-8">
        <label className="grid gap-2 text-sm font-bold">Report title
          <input className={input} name="title" required minLength={5} maxLength={120} value={title} onChange={e => setTitle(e.target.value)} />
        </label>
        <label className="grid gap-2 text-sm font-bold">Category
          <select className={input} name="category" required value={category} onChange={e => setCategory(e.target.value)}>
            <option value="">Select a category</option>
            {crimeCategories.map(value => <option key={value}>{value}</option>)}
          </select>
        </label>
        <label className="grid gap-2 text-sm font-bold">What happened?
          <textarea className={input} name="description" required rows={6} minLength={20} maxLength={2000} value={description} onChange={e => setDescription(e.target.value)} aria-describedby="report-guidance" />
          <span id="report-guidance" className="font-medium text-muted">20–2,000 characters. Describe what you observed without including names, account numbers, passwords, or private evidence.</span>
        </label>
        <div hidden><label>Leave this blank<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
        <label className="flex min-h-11 items-center gap-3 text-sm font-bold">
          <input className="size-4 shrink-0 accent-detail" type="checkbox" name="consent" value="yes" required checked={consent} onChange={e => setConsent(e.target.checked)} />
          I understand this goes to Lekha admins, not to the police.
        </label>
        {result.status === 'error' && <p role="alert" className="text-sm font-bold text-danger">{result.message}</p>}
        <button disabled={pending} className="min-h-11 w-fit whitespace-nowrap rounded-lg bg-action px-4 font-bold text-action-ink hover:bg-action-hover disabled:cursor-wait disabled:opacity-75">{pending ? 'Sending report…' : 'Submit private report'}</button>
      </form>}
  </>
}
