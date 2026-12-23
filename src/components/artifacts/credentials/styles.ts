export const ROW_LIST = 'flex flex-col divide-y divide-line'

export const ROW =
  'flex flex-col gap-3 py-4 first:pt-0 last:pb-0 @card:flex-row @card:justify-between @card:gap-6'

// One card per row on narrow cards, two once the section card is wide
export const CARD_GRID =
  'grid grid-cols-1 items-stretch gap-4 @card:grid-cols-2'
