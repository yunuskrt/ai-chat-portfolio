import React from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { Select as BaseSelect } from '@base-ui/react/select'
import {
  POPUP_MOTION,
  POPUP_OFFSET,
  POPUP_SURFACE,
} from '@/components/ui/styles'

export type SelectOption<T extends string> = {
  value: T
  label: string
  lang?: string
}

type SelectProps<T extends string> = {
  value: T
  options: readonly SelectOption<T>[]
  onValueChange: (value: T) => void
  labelledBy?: string
}

const TRIGGER =
  'inline-flex h-8.5 max-w-full min-w-0 items-center gap-1.5 rounded-md px-2.5 text-ui font-medium text-ink transition-[color,background-color] duration-(--duration-fast) hover:bg-soft data-popup-open:bg-soft pointer-coarse:h-11'

const ITEM =
  'mx-1 flex h-9.5 cursor-default items-center justify-between gap-3 rounded-sm px-3 text-ui outline-hidden select-none data-highlighted:bg-soft pointer-coarse:h-11'

export const Select = <T extends string>(props: SelectProps<T>) => {
  return (
    <BaseSelect.Root
      value={props.value}
      items={props.options}
      onValueChange={(next) => {
        if (next !== null) props.onValueChange(next)
      }}
    >
      <BaseSelect.Trigger
        aria-labelledby={props.labelledBy}
        className={TRIGGER}
      >
        <BaseSelect.Value className="truncate" />
        <BaseSelect.Icon className="shrink-0 text-muted">
          <ChevronDown aria-hidden className="size-4" />
        </BaseSelect.Icon>
      </BaseSelect.Trigger>
      <BaseSelect.Portal>
        <BaseSelect.Positioner
          align="end"
          sideOffset={POPUP_OFFSET}
          alignItemWithTrigger={false}
        >
          <BaseSelect.Popup
            className={`${POPUP_SURFACE} ${POPUP_MOTION} min-w-40 py-1`}
          >
            {props.options.map((option) => (
              <BaseSelect.Item
                key={option.value}
                value={option.value}
                lang={option.lang}
                className={ITEM}
              >
                <BaseSelect.ItemText>{option.label}</BaseSelect.ItemText>
                <BaseSelect.ItemIndicator className="text-ink">
                  <Check aria-hidden className="size-4" />
                </BaseSelect.ItemIndicator>
              </BaseSelect.Item>
            ))}
          </BaseSelect.Popup>
        </BaseSelect.Positioner>
      </BaseSelect.Portal>
    </BaseSelect.Root>
  )
}
