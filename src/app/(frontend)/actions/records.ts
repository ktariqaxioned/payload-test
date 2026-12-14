'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'

import config from '@payload-config'
import { getCurrentUser } from '@/lib/auth'
import {
  CATEGORY_OPTIONS,
  DEFAULT_REMIND_DAYS,
  REMIND_DAY_OPTIONS,
  type CategoryValue,
  type RemindDayValue,
} from '@/lib/record-options'
import type { User } from '@/payload-types'

export type RecordFormState = {
  error?: string
} | null

type ParsedRecordInput = {
  title: string
  category: CategoryValue
  expiresAt: string
  notes?: string
  remindDays: RemindDayValue[]
  attachment: File | null
}

function isCategory(value: string): value is CategoryValue {
  return CATEGORY_OPTIONS.some((option) => option.value === value)
}

function isRemindDay(value: string): value is RemindDayValue {
  return REMIND_DAY_OPTIONS.some((option) => option.value === value)
}

function parseRecordForm(
  formData: FormData,
): { ok: true; data: ParsedRecordInput } | { ok: false; error: string } {
  const title = String(formData.get('title') || '').trim()
  const category = String(formData.get('category') || '').trim()
  const expiresAtRaw = String(formData.get('expiresAt') || '').trim()
  const notes = String(formData.get('notes') || '').trim()
  const remindDays = formData.getAll('remindDays').map(String).filter(isRemindDay)

  if (!title) return { ok: false, error: 'Title is required.' }
  if (!isCategory(category)) return { ok: false, error: 'Choose a valid category.' }
  if (!expiresAtRaw) return { ok: false, error: 'Expiry date is required.' }

  const expiresAtDate = new Date(`${expiresAtRaw}T23:59:59`)
  if (Number.isNaN(expiresAtDate.getTime())) {
    return { ok: false, error: 'Expiry date is invalid.' }
  }

  const attachmentValue = formData.get('attachment')
  const attachment =
    attachmentValue instanceof File && attachmentValue.size > 0 ? attachmentValue : null

  return {
    ok: true,
    data: {
      title,
      category,
      expiresAt: expiresAtDate.toISOString(),
      notes: notes || undefined,
      remindDays: remindDays.length > 0 ? remindDays : DEFAULT_REMIND_DAYS,
      attachment,
    },
  }
}

async function uploadAttachment(file: File, user: User) {
  const payload = await getPayload({ config })
  const buffer = Buffer.from(await file.arrayBuffer())

  const media = await payload.create({
    collection: 'media',
    data: {
      alt: file.name || 'Attachment',
    },
    file: {
      data: buffer,
      mimetype: file.type || 'application/octet-stream',
      name: file.name || 'attachment',
      size: file.size,
    },
    user,
    overrideAccess: false,
  })

  return media.id
}

export async function createRecordAction(
  _prev: RecordFormState,
  formData: FormData,
): Promise<RecordFormState> {
  const user = await getCurrentUser()
  if (!user) redirect('/login')

  const parsed = parseRecordForm(formData)
  if (!parsed.ok) return { error: parsed.error }

  const payload = await getPayload({ config })
  let recordId: number

  try {
    let attachmentId: number | undefined
    if (parsed.data.attachment) {
      attachmentId = await uploadAttachment(parsed.data.attachment, user)
    }

    const record = await payload.create({
      collection: 'records',
      data: {
        title: parsed.data.title,
        category: parsed.data.category,
        expiresAt: parsed.data.expiresAt,
        notes: parsed.data.notes,
        remindDays: parsed.data.remindDays,
        archived: false,
        ...(attachmentId !== undefined ? { attachment: attachmentId } : {}),
      },
      user,
      overrideAccess: false,
    })
    recordId = record.id
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not create record.'
    return { error: message }
  }

  revalidatePath('/dashboard')
  redirect(`/dashboard/${recordId}`)
}

export async function updateRecordAction(
  id: number,
  _prev: RecordFormState,
  formData: FormData,
): Promise<RecordFormState> {
  const user = await getCurrentUser()
  if (!user) redirect('/login')

  const parsed = parseRecordForm(formData)
  if (!parsed.ok) return { error: parsed.error }

  const payload = await getPayload({ config })

  try {
    let attachmentId: number | undefined
    if (parsed.data.attachment) {
      attachmentId = await uploadAttachment(parsed.data.attachment, user)
    }

    await payload.update({
      collection: 'records',
      id,
      data: {
        title: parsed.data.title,
        category: parsed.data.category,
        expiresAt: parsed.data.expiresAt,
        notes: parsed.data.notes,
        remindDays: parsed.data.remindDays,
        ...(attachmentId !== undefined ? { attachment: attachmentId } : {}),
      },
      user,
      overrideAccess: false,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not update record.'
    return { error: message }
  }

  revalidatePath('/dashboard')
  revalidatePath(`/dashboard/${id}`)
  redirect(`/dashboard/${id}`)
}

export async function archiveRecordAction(id: number): Promise<void> {
  const user = await getCurrentUser()
  if (!user) redirect('/login')

  const payload = await getPayload({ config })

  await payload.update({
    collection: 'records',
    id,
    data: {
      archived: true,
    },
    user,
    overrideAccess: false,
  })

  revalidatePath('/dashboard')
  redirect('/dashboard')
}
