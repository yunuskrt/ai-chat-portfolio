import React from 'react'
import { notFound } from 'next/navigation'
import {
  ButtonsDemo,
  OverlaysDemo,
  ToastDemo,
} from '@/components/dev/KitPreview'
import ThemeToggle from '@/components/workspace/ThemeToggle'

type Props = {}

const DevKitPage = ({}: Props) => {
  if (process.env.NODE_ENV === 'production') notFound()

  return (
    <main className="mx-auto flex max-w-wide flex-col gap-6 p-5 md:p-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">UI kit</h1>
          <p className="text-sm text-muted">
            Base UI parts from components/ui · dev only
          </p>
        </div>
        <ThemeToggle />
      </header>
      <ButtonsDemo />
      <OverlaysDemo />
      <ToastDemo />
    </main>
  )
}

export default DevKitPage
