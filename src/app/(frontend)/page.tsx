import Link from 'next/link'
import React from 'react'

import { getCurrentUser } from '@/lib/auth'

export default async function HomePage() {
  const user = await getCurrentUser()

  return (
    <div className="home">
      <div className="content">
        <p className="brand">RenewalRadar</p>
        <h1>Never miss a renewal again</h1>
        <p className="lead">
          Track passports, insurance, leases, warranties, and more — with reminders before they
          expire.
        </p>
        <div className="links">
          {user ? (
            <Link className="admin" href="/dashboard">
              Go to dashboard
            </Link>
          ) : (
            <>
              <Link className="admin" href="/login">
                Sign in
              </Link>
              <Link className="docs" href="/dashboard">
                Dashboard
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
