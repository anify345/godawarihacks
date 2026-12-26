'use client'

import dynamic from 'next/dynamic'

const Lekha = dynamic(() => import('./App'), {
  ssr: false,
  loading: () => <div className="min-h-svh bg-paper" />,
})

export default Lekha
