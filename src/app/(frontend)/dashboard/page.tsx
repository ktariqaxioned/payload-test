import Link from 'next/link'
import { redirect } from 'next/navigation'
import React from 'react'

import { getCurrentUser } from '@/lib/auth'
import {
  bucketRecords,
  categoryLabel,
  formatExpiryDate,
  listActiveRecords,
} from '@/lib/records'
import type { Record } from '@/payload-types'

function RecordList({
  title,
  records,
  empty,
}: {
  title: string
  records: Record[]
  empty: string
}) {
  return (
    <section className="record-bucket">
      <div className="record-bucket-header">
        <h2>{title}</h2>
        <span className="record-count">{records.length}</span>
      </div>
      {records.length === 0 ? (
        <p className="record-empty">{empty}</p>
      ) : (
        <ul className="record-list">
          {records.map((record) => (
            <li key={record.id}>
              <Link className="record-row" href={`/dashboard/${record.id}`}>
                <div>
                  <strong>{record.title}</strong>
                  <span className="record-meta">{categoryLabel(record.category)}</span>
                </div>
                <time dateTime={record.expiresAt}>{formatExpiryDate(record.expiresAt)}</time>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default async function DashboardPage() {
  const user = await getCurrentUser()
  if (!user) redirect('/login')

  const records = await listActiveRecords(user)
  const { overdue, next30, later } = bucketRecords(records)

  return (
    <section>
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p className="page-lead">Active renewals for your account.</p>
        </div>
        <Link className="button-primary" href="/dashboard/new">
          New record
        </Link>
      </div>

      <div className="record-buckets">
        <RecordList
          empty="Nothing overdue."
          records={overdue}
          title="Overdue"
        />
        <RecordList
          empty="Nothing due in the next 30 days."
          records={next30}
          title="Next 30 days"
        />
        <RecordList
          empty="Nothing further out."
          records={later}
          title="Later"
        />
      </div>
    </section>
  )
}
