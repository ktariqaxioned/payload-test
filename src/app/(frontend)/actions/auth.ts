'use server'

import { login, logout } from '@payloadcms/next/auth'
import { redirect } from 'next/navigation'

import config from '@payload-config'

export type AuthFormState = {
  error?: string
} | null

export async function loginAction(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = String(formData.get('email') || '').trim()
  const password = String(formData.get('password') || '')

  if (!email || !password) {
    return { error: 'Email and password are required.' }
  }

  try {
    await login({
      collection: 'users',
      config,
      email,
      password,
    })
  } catch {
    return { error: 'Invalid email or password.' }
  }

  redirect('/dashboard')
}

export async function logoutAction(): Promise<void> {
  await logout({ config })
  redirect('/login')
}
