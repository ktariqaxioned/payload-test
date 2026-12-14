import Link from 'next/link'
import React from 'react'

import { createRecordAction } from '../../actions/records'
import { RecordForm } from '../RecordForm'

export default function NewRecordPage() {
  return (
    <section className="form-page">
      <div className="page-header">
        <div>
          <h1>New record</h1>
          <p className="page-lead">Add something you need to renew.</p>
        </div>
        <Link className="button-secondary" href="/dashboard">
          Back
        </Link>
      </div>

      <RecordForm action={createRecordAction} submitLabel="Create record" />
    </section>
  )
}
