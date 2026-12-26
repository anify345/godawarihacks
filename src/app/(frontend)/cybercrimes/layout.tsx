import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'

export default function CybercrimeLayout({ children }: { children: ReactNode }) {
  return <div lang="en" className="min-h-svh bg-paper text-ink">
    <header className="border-b border-line bg-panel">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 px-4 py-3 sm:px-8">
        <Link href="/" className="inline-flex min-h-11 items-center gap-2 font-extrabold tracking-widest" aria-label="Lekha home">
          <Image src="/lekha-icon.webp" alt="" width={36} height={36} /> LEKHA
        </Link>
        <nav aria-label="Cybercrime directory" className="flex flex-wrap items-center gap-x-5 text-sm font-bold">
          <Link href="/cybercrimes" className="inline-flex min-h-11 items-center hover:underline">Verified records</Link>
          <Link href="/cybercrimes/report" className="inline-flex min-h-11 items-center whitespace-nowrap hover:underline">Submit a private report</Link>
        </nav>
      </div>
    </header>
    {children}
  </div>
}
