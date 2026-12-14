import { getPayload } from 'payload'

import config from '@payload-config'
import type { Record, User } from '@/payload-types'

export type RecordBuckets = {
  overdue: Record[]
  next30: Record[]
  later: Record[]
}

export async function listActiveRecords(user: User): Promise<Record[]> {
  const payload = await getPayload({ config })
  const result = await payload.find({
    collection: 'records',
    where: {
      archived: {
        not_equals: true,
      },
    },
    sort: 'expiresAt',
    limit: 200,
    depth: 1,
    user,
    overrideAccess: false,
  })

  return result.docs
}

export async function getRecordById(user: User, id: number | string): Promise<Record | null> {
  const payload = await getPayload({ config })

  try {
    const doc = await payload.findByID({
      collection: 'records',
      id,
      depth: 1,
      user,
      overrideAccess: false,
    })
    return doc
  } catch {
    return null
  }
}

export function bucketRecords(records: Record[], now = new Date()): RecordBuckets {
  const in30 = new Date(now)
  in30.setDate(in30.getDate() + 30)

  const buckets: RecordBuckets = {
    overdue: [],
    next30: [],
    later: [],
  }

  for (const record of records) {
    const expiresAt = new Date(record.expiresAt)
    if (expiresAt < now) {
      buckets.overdue.push(record)
    } else if (expiresAt <= in30) {
      buckets.next30.push(record)
    } else {
      buckets.later.push(record)
    }
  }

  return buckets
}

export function formatExpiryDate(value: string): string {
  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(value))
}

export function toDateInputValue(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function categoryLabel(value: string): string {
  const match = {
    passport: 'Passport',
    insurance: 'Insurance',
    lease: 'Lease',
    warranty: 'Warranty',
    id: 'ID',
    vehicle: 'Vehicle',
    health: 'Health',
    other: 'Other',
  }[value]

  return match ?? value
}
