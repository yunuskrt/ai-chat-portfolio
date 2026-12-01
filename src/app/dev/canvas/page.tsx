import React from 'react'
import { notFound } from 'next/navigation'
import { CanvasPreview } from '@/components/dev/CanvasPreview'
import ThemeToggle from '@/components/workspace/ThemeToggle'

type Props = {}

const DevCanvasPage = ({}: Props) => {
  if (process.env.NODE_ENV === 'production') notFound()

  return (
    <main className="mx-auto flex max-w-wide flex-col gap-6 p-5 md:p-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Canvas</h1>
          <p className="text-sm text-muted">
            Tabs, generating skeleton and empty state · dev only
          </p>
        </div>
        <ThemeToggle />
      </header>
      <CanvasPreview />
    </main>
  )
}

export default DevCanvasPage
