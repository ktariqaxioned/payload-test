import Link from 'next/link'
import { redirect } from 'next/navigation'
import React from 'react'

import { getCurrentUser } from '@/lib/auth'

import { LoginForm } from './LoginForm'

export default async function LoginPage() {
  const user = await getCurrentUser()
  if (user) redirect('/dashboard')

  return (
    <div className="auth-page">
      <div className="auth-card">
        <p className="brand">RenewalRadar</p>
        <h1>Sign in</h1>
        <p className="auth-lead">Track passports, insurance, leases, and other renewals.</p>
        <LoginForm />
        <p className="auth-footer">
          <Link href="/">Back to home</Link>
        </p>
      </div>
    </div>
  )
}
