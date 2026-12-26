import ReportForm from './ReportForm'

export const metadata = { title: 'Submit a private report · Lekha' }

export default function ReportPage() {
  return <main className="mx-auto max-w-3xl px-4 py-12 sm:px-8 sm:py-16">
    <p className="text-sm font-bold text-detail">Admin review only</p>
    <h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">Submit a private report</h1>
    <p className="mt-4 leading-relaxed text-muted">Only Lekha admins can read submissions. A report is an unverified allegation, not a public record or an official police complaint.</p>
    <p className="mt-3 mb-7 text-sm leading-relaxed text-muted">To file an official complaint, visit the <a href="https://cyberbureau.nepalpolice.gov.np/" className="inline-flex min-h-11 items-center font-bold text-detail underline underline-offset-4">Nepal Police Cyber Bureau</a>.</p>
    <ReportForm />
  </main>
}
