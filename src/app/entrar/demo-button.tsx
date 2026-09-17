'use client'

import { useActionState } from 'react'
import { signInDemo, type FormState } from '@/app/actions/auth'
import { FormMessage, SubmitButton } from '@/components/forms'

export function DemoButton() {
  const [state, action] = useActionState<FormState>(signInDemo, {})
  return (
    <form action={action} className="flex flex-col gap-2">
      <SubmitButton pending="Entrando...">Entrar na demonstração</SubmitButton>
      <FormMessage state={state} />
    </form>
  )
}
