import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import React from 'react'

import { getCurrentUser } from '@/lib/auth'
import type { RemindDayValue } from '@/lib/record-options'
import { getRecordById, toDateInputValue } from '@/lib/records'
import type { Media } from '@/payload-types'

import { archiveRecordAction, updateRecordAction } from '../../actions/records'
import { RecordForm } from '../RecordForm'

type PageProps = {
  params: Promise<{
    id: string
  }>
}

export default async function EditRecordPage({ params }: PageProps) {
  const user = await getCurrentUser()
  if (!user) redirect('/login')

  const { id } = await params
  const record = await getRecordById(user, id)
  if (!record || record.archived) notFound()

  const attachment =
    record.attachment && typeof record.attachment === 'object'
      ? (record.attachment as Media)
      : null

  const updateAction = updateRecordAction.bind(null, record.id)
  const archiveAction = archiveRecordAction.bind(null, record.id)

  return (
    <section className="form-page">
      <div className="page-header">
        <div>
          <h1>Edit record</h1>
          <p className="page-lead">{record.title}</p>
        </div>
        <Link className="button-secondary" href="/dashboard">
          Back
        </Link>
      </div>

      <RecordForm
        action={updateAction}
        initial={{
          title: record.title,
          category: record.category,
          expiresAt: toDateInputValue(record.expiresAt),
          notes: record.notes,
          remindDays: (record.remindDays as RemindDayValue[] | null) ?? undefined,
          attachmentName: attachment?.filename ?? attachment?.alt ?? null,
        }}
        submitLabel="Save changes"
      />

      <form action={archiveAction} className="archive-form">
        <button className="button-danger" type="submit">
          Archive record
        </button>
      </form>
    </section>
  )
}
