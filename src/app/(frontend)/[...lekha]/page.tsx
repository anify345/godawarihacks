import { notFound } from 'next/navigation'
import Lekha from '@/lekha/NextEntry'

const fixedRoutes = [
  ['safety'], ['privacy'], ['terms'],
  ['auth', 'login'], ['auth', 'register'], ['auth', 'forgot'], ['auth', 'reset'],
  ['app'], ['app', 'cases'], ['app', 'cases', 'new'], ['app', 'evidence'], ['app', 'analysis'],
  ['app', 'reports'], ['app', 'audit'], ['app', 'help'], ['app', 'settings'],
]

export function generateStaticParams() {
  return fixedRoutes.map(lekha => ({ lekha }))
}

export default async function Page({ params }: { params: Promise<{ lekha: string[] }> }) {
  const { lekha } = await params
  const fixed = fixedRoutes.some((route) => route.join('/') === lekha.join('/'))
  const caseRoute = lekha[0] === 'app' && lekha[1] === 'cases' && (lekha.length === 3 || lekha.length === 4)
  if (!fixed && !caseRoute) notFound()
  return <Lekha />
}
