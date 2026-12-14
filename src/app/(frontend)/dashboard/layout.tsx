import Link from 'next/link'
import { redirect } from 'next/navigation'
import React from 'react'

import { getCurrentUser } from '@/lib/auth'

import { logoutAction } from '../actions/auth'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await getCurrentUser()
  if (!user) redirect('/login')

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <Link className="brand" href="/dashboard">
          RenewalRadar
        </Link>
        <div className="dashboard-user">
          <Link className="button-secondary" href="/dashboard/new">
            New
          </Link>
          <span>{user.email}</span>
          <form action={logoutAction}>
            <button type="submit">Log out</button>
          </form>
        </div>
      </header>
      <div className="dashboard-body">{children}</div>
    </div>
  )
}
