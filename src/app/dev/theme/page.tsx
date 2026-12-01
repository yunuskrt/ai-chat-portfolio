import React from 'react'
import { notFound } from 'next/navigation'
import {
  PaletteSection,
  ShapeSection,
  StatesSection,
  TypeSection,
} from '@/components/dev/ThemePreview'
import ThemeToggle from '@/components/workspace/ThemeToggle'

type Props = {}

const DevThemePage = ({}: Props) => {
  if (process.env.NODE_ENV === 'production') notFound()

  return (
    <main className="mx-auto flex max-w-wide flex-col gap-6 p-5 md:p-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Theme preview
          </h1>
          <p className="text-sm text-muted">
            Design tokens from globals.css · dev only
          </p>
        </div>
        <ThemeToggle />
      </header>
      <PaletteSection />
      <TypeSection />
      <ShapeSection />
      <StatesSection />
    </main>
  )
}

export default DevThemePage
