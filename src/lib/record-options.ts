export const CATEGORY_OPTIONS = [
  { label: 'Passport', value: 'passport' },
  { label: 'Insurance', value: 'insurance' },
  { label: 'Lease', value: 'lease' },
  { label: 'Warranty', value: 'warranty' },
  { label: 'ID', value: 'id' },
  { label: 'Vehicle', value: 'vehicle' },
  { label: 'Health', value: 'health' },
  { label: 'Other', value: 'other' },
] as const

export const REMIND_DAY_OPTIONS = [
  { label: '30 days before', value: '30' },
  { label: '14 days before', value: '14' },
  { label: '7 days before', value: '7' },
  { label: '1 day before', value: '1' },
] as const

export type CategoryValue = (typeof CATEGORY_OPTIONS)[number]['value']
export type RemindDayValue = (typeof REMIND_DAY_OPTIONS)[number]['value']

export const DEFAULT_REMIND_DAYS: RemindDayValue[] = ['30', '14', '7', '1']
