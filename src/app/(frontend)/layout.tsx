import React from 'react'
import './styles.css'

export const metadata = {
  description: 'Track renewals and expiry dates with RenewalRadar.',
  title: 'RenewalRadar',
}

export default async function RootLayout(props: { children: React.ReactNode }) {
  const { children } = props

  return (
    <html lang="en">
      <body>
        <main>{children}</main>
      </body>
    </html>
  )
}
