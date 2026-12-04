import React, { type ReactNode } from 'react'
import { ArrowUp } from 'lucide-react'

const COLOR_TOKENS = [
  { name: 'ground', className: 'bg-ground' },
  { name: 'pane', className: 'bg-pane' },
  { name: 'card', className: 'bg-card' },
  { name: 'soft', className: 'bg-soft' },
  { name: 'line', className: 'bg-line' },
  { name: 'line-strong', className: 'bg-line-strong' },
  { name: 'ink', className: 'bg-ink' },
  { name: 'muted', className: 'bg-muted' },
  { name: 'accent', className: 'bg-accent' },
  { name: 'accent-text', className: 'bg-accent-text' },
  { name: 'accent-soft', className: 'bg-accent-soft' },
  { name: 'on-accent', className: 'bg-on-accent' },
  { name: 'success', className: 'bg-success' },
  { name: 'success-text', className: 'bg-success-text' },
  { name: 'success-soft', className: 'bg-success-soft' },
  { name: 'scrim', className: 'bg-scrim' },
]

const SURFACES = [
  { name: 'ground', className: 'bg-ground' },
  { name: 'pane', className: 'bg-pane' },
  { name: 'card', className: 'bg-card' },
  { name: 'soft', className: 'bg-soft' },
]

const TEXT_SIZES = [
  { name: 'text-xs', px: 12, className: 'text-xs' },
  { name: 'text-sm', px: 13, className: 'text-sm' },
  { name: 'text-ui', px: 14, className: 'text-ui' },
  { name: 'text-base', px: 15, className: 'text-base' },
  { name: 'text-md', px: 16, className: 'text-md' },
  { name: 'text-lg', px: 18, className: 'text-lg' },
  { name: 'text-xl', px: 20, className: 'text-xl' },
  { name: 'text-2xl', px: 24, className: 'text-2xl' },
  { name: 'text-display', px: 38, className: 'text-display' },
]

const WEIGHTS = [
  { name: 'font-normal · 400', className: 'font-normal' },
  { name: 'font-medium · 500', className: 'font-medium' },
  { name: 'font-semibold · 600', className: 'font-semibold' },
]

const LANGUAGE_SAMPLES = [
  'Ouvert aux postes en ingénierie IA',
  'Télécharger le CV · Afficher tout',
  'Yapay zekâ mühendisi · ğ ş ı İ ç ö ü',
]

const RADII = [
  { name: 'xs · 6', className: 'rounded-xs' },
  { name: 'sm · 8', className: 'rounded-sm' },
  { name: 'md · 10', className: 'rounded-md' },
  { name: 'lg · 12', className: 'rounded-lg' },
  { name: 'xl · 16', className: 'rounded-xl' },
  { name: '2xl · 18', className: 'rounded-2xl' },
  { name: 'sheet · 22', className: 'rounded-sheet' },
]

const SHADOWS = [
  { name: 'shadow-1', className: 'shadow-1' },
  { name: 'shadow-2', className: 'shadow-2' },
  { name: 'shadow-3', className: 'shadow-3' },
]

const SPACING = [
  { step: '1', className: 'w-1' },
  { step: '1.5', className: 'w-1.5' },
  { step: '2', className: 'w-2' },
  { step: '2.5', className: 'w-2.5' },
  { step: '3', className: 'w-3' },
  { step: '3.5', className: 'w-3.5' },
  { step: '4', className: 'w-4' },
  { step: '5', className: 'w-5' },
  { step: '6', className: 'w-6' },
  { step: '7', className: 'w-7' },
  { step: '8', className: 'w-8' },
  { step: '10', className: 'w-10' },
  { step: '12', className: 'w-12' },
  { step: '16', className: 'w-16' },
]

const LABEL_CLASSES = 'font-mono text-xs text-muted'
const BUTTON_CLASSES =
  'inline-flex h-9 items-center justify-center rounded-md px-4 text-ui font-medium transition-[color,background-color]'

type PreviewSectionProps = { id: string; title: string; children: ReactNode }

export const PreviewSection = ({
  id,
  title,
  children,
}: PreviewSectionProps) => {
  return (
    <section
      aria-labelledby={id}
      className="rounded-xl border border-line bg-card p-5 shadow-1 md:p-7"
    >
      <h2 id={id} className="mb-5 text-lg font-semibold tracking-tight">
        {title}
      </h2>
      {children}
    </section>
  )
}

type PaletteSectionProps = {}

export const PaletteSection = ({}: PaletteSectionProps) => {
  return (
    <PreviewSection id="palette" title="Palette">
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {COLOR_TOKENS.map(({ name, className }) => (
          <li key={name} className="flex flex-col gap-1.5">
            <span
              className={`h-14 rounded-lg border border-line ${className}`}
            />
            <span className={LABEL_CLASSES}>{name}</span>
          </li>
        ))}
      </ul>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {SURFACES.map(({ name, className }) => (
          <div
            key={name}
            className={`rounded-lg border border-line p-4 ${className}`}
          >
            <p className={LABEL_CLASSES}>on {name}</p>
            <p className="mt-2 text-ink">Ink text</p>
            <p className="text-muted">Muted text</p>
            <p className="text-accent-text">Accent text</p>
          </div>
        ))}
      </div>
    </PreviewSection>
  )
}

type TypeSectionProps = {}

export const TypeSection = ({}: TypeSectionProps) => {
  return (
    <PreviewSection id="type" title="Type">
      <ul className="flex flex-col gap-3">
        {TEXT_SIZES.map(({ name, px, className }) => (
          <li
            key={name}
            className="flex flex-col gap-1 border-b border-line pb-3 sm:flex-row sm:items-baseline sm:gap-4"
          >
            <span className={`${LABEL_CLASSES} sm:w-32 sm:shrink-0`}>
              {name} · {px}
            </span>
            <span className={`${className} min-w-0`}>
              Ask my portfolio anything
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-6 grid gap-6 md:grid-cols-3">
        <div className="flex flex-col gap-1">
          {WEIGHTS.map(({ name, className }) => (
            <p key={name} className={className}>
              {name}
            </p>
          ))}
        </div>
        <div className="flex flex-col gap-1 font-mono text-xs">
          <p>
            read<span className="text-muted">(projects.json)</span>
          </p>
          <p>
            search_knowledge<span className="text-muted">(&quot;ai&quot;)</span>
          </p>
          <p className="text-muted">projects.tsx</p>
        </div>
        <div className="flex flex-col gap-1">
          {LANGUAGE_SAMPLES.map((sample) => (
            <p key={sample}>{sample}</p>
          ))}
        </div>
      </div>
    </PreviewSection>
  )
}

type ShapeSectionProps = {}

export const ShapeSection = ({}: ShapeSectionProps) => {
  return (
    <PreviewSection id="shape" title="Shape">
      <ul className="flex flex-wrap gap-4">
        {RADII.map(({ name, className }) => (
          <li key={name} className="flex flex-col items-center gap-1.5">
            <span
              className={`size-16 border border-line-strong bg-soft ${className}`}
            />
            <span className={LABEL_CLASSES}>{name}</span>
          </li>
        ))}
      </ul>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {SHADOWS.map(({ name, className }) => (
          <div
            key={name}
            className={`rounded-xl border border-line bg-card p-5 ${className}`}
          >
            <span className={LABEL_CLASSES}>{name}</span>
          </div>
        ))}
      </div>
      <ul className="mt-6 flex flex-col gap-1.5">
        {SPACING.map(({ step, className }) => (
          <li key={step} className="flex items-center gap-3">
            <span className={`${LABEL_CLASSES} w-8`}>{step}</span>
            <span className={`h-2 rounded-xs bg-accent ${className}`} />
          </li>
        ))}
      </ul>
    </PreviewSection>
  )
}

type StatesSectionProps = {}

export const StatesSection = ({}: StatesSectionProps) => {
  return (
    <PreviewSection id="states" title="States">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          className={`${BUTTON_CLASSES} bg-ink text-pane hover:bg-ink/85`}
        >
          Primary
        </button>
        <button
          type="button"
          className={`${BUTTON_CLASSES} border border-line-strong bg-pane text-ink hover:bg-soft`}
        >
          Secondary
        </button>
        <button
          type="button"
          aria-label="Send"
          className="inline-flex size-9 items-center justify-center rounded-md bg-accent text-on-accent transition-[color,background-color]"
        >
          <ArrowUp aria-hidden className="size-4" />
        </button>
        <button
          type="button"
          disabled
          className={`${BUTTON_CLASSES} cursor-not-allowed bg-soft text-muted`}
        >
          Disabled
        </button>
        <a href="#palette" className="text-ui text-accent-text underline">
          Link to palette
        </a>
        <span className="inline-flex items-center gap-2 rounded-full bg-success-soft px-3 py-1 text-sm text-success-text">
          <span aria-hidden className="size-2 rounded-full bg-success" />
          Online
        </span>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="flex items-center gap-3 rounded-lg bg-soft p-3">
          <span
            aria-hidden
            className="size-4 animate-step-spin rounded-full border-2 border-line border-t-accent"
          />
          <span className="font-mono text-xs">step-spin</span>
        </div>
        <div className="flex items-center gap-1 rounded-lg bg-soft p-3">
          <span>Streaming reply</span>
          <span
            aria-hidden
            className="inline-block h-4 w-0.5 animate-caret bg-accent"
          />
        </div>
        <div className="flex flex-col gap-2 rounded-lg bg-soft p-3">
          <span className="h-3 w-4/5 animate-shimmer rounded-xs bg-[linear-gradient(90deg,var(--yk-line)_25%,var(--yk-card)_50%,var(--yk-line)_75%)] bg-size-[200%_100%]" />
          <span className="h-3 w-3/5 animate-shimmer rounded-xs bg-[linear-gradient(90deg,var(--yk-line)_25%,var(--yk-card)_50%,var(--yk-line)_75%)] bg-size-[200%_100%]" />
        </div>
        <div className="animate-cite rounded-lg border border-line p-3">
          <span className="font-mono text-xs">cite · runs once on load</span>
        </div>
      </div>
    </PreviewSection>
  )
}
