'use client'

import React, { useActionState } from 'react'

import { loginAction, type AuthFormState } from '../actions/auth'

const initialState: AuthFormState = null

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, initialState)

  return (
    <form action={formAction} className="auth-form">
      <label>
        Email
        <input
          autoComplete="email"
          name="email"
          required
          type="email"
        />
      </label>
      <label>
        Password
        <input
          autoComplete="current-password"
          name="password"
          required
          type="password"
        />
      </label>
      {state?.error ? <p className="auth-error">{state.error}</p> : null}
      <button disabled={pending} type="submit">
        {pending ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  )
}
