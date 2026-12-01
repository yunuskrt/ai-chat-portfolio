import React, { type ComponentProps, type ReactNode } from 'react'
import { Button as BaseButton } from '@base-ui/react/button'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'send' | 'icon'

const BASE =
  'inline-flex max-w-full shrink-0 items-center justify-center gap-2 rounded-md [&_svg]:shrink-0 text-ui font-medium whitespace-nowrap select-none transition-[color,background-color] duration-(--duration-fast) data-disabled:cursor-not-allowed data-disabled:border-line data-disabled:bg-soft data-disabled:text-muted'

const TEXT_SIZE = 'h-10 px-4 pointer-coarse:h-11'
const SQUARE_SIZE = 'size-8.5 pointer-coarse:size-11'

const VARIANTS: Record<ButtonVariant, string> = {
  primary: `${TEXT_SIZE} bg-ink text-pane hover:not-data-disabled:bg-ink/85`,
  secondary: `${TEXT_SIZE} border border-line-strong bg-pane text-ink hover:not-data-disabled:bg-soft`,
  ghost: `${TEXT_SIZE} text-ink hover:not-data-disabled:bg-soft`,
  send: `${SQUARE_SIZE} bg-accent text-on-accent hover:not-data-disabled:bg-accent/90`,
  icon: `${SQUARE_SIZE} text-muted hover:not-data-disabled:bg-soft hover:not-data-disabled:text-ink`,
}

export const buttonClasses = (
  variant: ButtonVariant = 'primary',
  className = '',
) => `${BASE} ${VARIANTS[variant]} ${className}`.trim()

type ButtonProps = Omit<ComponentProps<typeof BaseButton>, 'className'> & {
  variant?: ButtonVariant
  className?: string
}

export const Button = ({ variant, className, ...props }: ButtonProps) => {
  return <BaseButton className={buttonClasses(variant, className)} {...props} />
}

type ButtonLabelProps = { children: ReactNode }

export const ButtonLabel = ({ children }: ButtonLabelProps) => {
  return <span className="min-w-0 truncate">{children}</span>
}
