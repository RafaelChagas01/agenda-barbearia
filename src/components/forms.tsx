'use client'

import { useFormStatus } from 'react-dom'

export function SubmitButton({ children, pending, className = 'btn' }: { children: React.ReactNode; pending?: string; className?: string }) {
  const { pending: isPending } = useFormStatus()
  return (
    <button type="submit" className={className} disabled={isPending}>
      {isPending && pending ? pending : children}
    </button>
  )
}

export function FormMessage({ state }: { state: { error?: string; ok?: string } }) {
  if (state.error) {
    return (
      <p role="alert" className="text-sm text-danger">
        {state.error}
      </p>
    )
  }
  if (state.ok) {
    return (
      <p role="status" className="text-sm text-ok">
        {state.ok}
      </p>
    )
  }
  return null
}
