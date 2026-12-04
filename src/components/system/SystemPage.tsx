import React, { type ReactNode } from 'react'

type Props = {
  title: string
  text: string
  identity?: ReactNode
  children: ReactNode
}

const SystemPage = ({ title, text, identity, children }: Props) => {
  return (
    <main className="min-h-dvh bg-ground px-4 py-12 text-ink md:py-20">
      <div className="mx-auto flex max-w-reading flex-col gap-6">
        {identity}
        <section className="rounded-xl border border-line bg-card p-6 shadow-1 md:p-8">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-2 text-base text-muted">{text}</p>
          <div className="mt-6 flex flex-wrap gap-3">{children}</div>
        </section>
      </div>
    </main>
  )
}

export default SystemPage
