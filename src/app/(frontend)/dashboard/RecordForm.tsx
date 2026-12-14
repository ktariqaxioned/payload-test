'use client'

import React, { useActionState } from 'react'

import {
  CATEGORY_OPTIONS,
  DEFAULT_REMIND_DAYS,
  REMIND_DAY_OPTIONS,
  type CategoryValue,
  type RemindDayValue,
} from '@/lib/record-options'

import type { RecordFormState } from '../actions/records'

type RecordFormProps = {
  action: (state: RecordFormState, formData: FormData) => Promise<RecordFormState>
  submitLabel: string
  initial?: {
    title?: string
    category?: CategoryValue
    expiresAt?: string
    notes?: string | null
    remindDays?: RemindDayValue[] | null
    attachmentName?: string | null
  }
}

export function RecordForm({ action, submitLabel, initial }: RecordFormProps) {
  const [state, formAction, pending] = useActionState(action, null)
  const selectedRemindDays = initial?.remindDays?.length
    ? initial.remindDays
    : DEFAULT_REMIND_DAYS

  return (
    <form action={formAction} className="record-form" encType="multipart/form-data">
      <label>
        Title
        <input
          defaultValue={initial?.title ?? ''}
          name="title"
          required
          type="text"
        />
      </label>

      <label>
        Category
        <select defaultValue={initial?.category ?? ''} name="category" required>
          <option disabled value="">
            Select category
          </option>
          {CATEGORY_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <label>
        Expires on
        <input
          defaultValue={initial?.expiresAt ?? ''}
          name="expiresAt"
          required
          type="date"
        />
      </label>

      <label>
        Notes
        <textarea defaultValue={initial?.notes ?? ''} name="notes" rows={4} />
      </label>

      <fieldset className="remind-days">
        <legend>Remind me</legend>
        {REMIND_DAY_OPTIONS.map((option) => (
          <label className="checkbox-row" key={option.value}>
            <input
              defaultChecked={selectedRemindDays.includes(option.value)}
              name="remindDays"
              type="checkbox"
              value={option.value}
            />
            {option.label}
          </label>
        ))}
      </fieldset>

      <label>
        Attachment
        <input accept="*/*" name="attachment" type="file" />
        {initial?.attachmentName ? (
          <span className="field-hint">Current: {initial.attachmentName}</span>
        ) : (
          <span className="field-hint">Optional</span>
        )}
      </label>

      {state?.error ? <p className="auth-error">{state.error}</p> : null}

      <button disabled={pending} type="submit">
        {pending ? 'Saving…' : submitLabel}
      </button>
    </form>
  )
}
