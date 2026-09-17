'use client'

import { useActionState } from 'react'
import { signIn, signUp, type FormState } from '@/app/actions/auth'
import { FormMessage, SubmitButton } from './forms'

export function AuthForm({ mode }: { mode: 'entrar' | 'cadastro' }) {
  const [state, action] = useActionState<FormState, FormData>(mode === 'entrar' ? signIn : signUp, {})

  return (
    <form action={action} className="flex flex-col gap-4">
      <div>
        <label htmlFor="email" className="label">
          Email
        </label>
        <input id="email" name="email" type="email" autoComplete="email" required maxLength={120} className="field" />
      </div>
      <div>
        <label htmlFor="password" className="label">
          Senha
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete={mode === 'entrar' ? 'current-password' : 'new-password'}
          required
          minLength={8}
          maxLength={72}
          className="field"
        />
      </div>
      <FormMessage state={state} />
      <SubmitButton pending="Aguarde...">{mode === 'entrar' ? 'Entrar' : 'Criar conta'}</SubmitButton>
    </form>
  )
}
