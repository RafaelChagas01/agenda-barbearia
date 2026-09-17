'use server'

import { redirect } from 'next/navigation'
import { env } from '@/lib/env'
import { createClient } from '@/lib/supabase/server'
import { credentialsSchema, firstError } from '@/lib/validation'

export type FormState = { error?: string; ok?: string }

export async function signIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = credentialsSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  })
  if (!parsed.success) return { error: firstError(parsed.error) }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword(parsed.data)
  // mensagem generica pra nao revelar se o email existe
  if (error) return { error: 'Email ou senha incorretos.' }

  redirect('/painel')
}

export async function signInDemo(): Promise<FormState> {
  const email = env.demoEmail()
  const password = env.demoPassword()
  if (!email || !password) return { error: 'A demonstração não está configurada.' }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) return { error: 'A demonstração está sendo restaurada. Tenta de novo em alguns minutos.' }

  redirect('/painel')
}

export async function signUp(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = credentialsSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  })
  if (!parsed.success) return { error: firstError(parsed.error) }

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signUp({
    ...parsed.data,
    options: { emailRedirectTo: `${env.siteUrl()}/auth/confirm` },
  })

  if (error) {
    if (error.code === 'weak_password') return { error: 'Senha fraca. Use letras e números.' }
    if (error.code === 'over_email_send_rate_limit') return { error: 'Muitos cadastros agora. Tenta de novo mais tarde.' }
    return { error: 'Não foi possível criar a conta.' }
  }

  if (data.session) redirect('/painel/comecar')
  return { ok: 'Conta criada. Confira seu email pra confirmar o cadastro.' }
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/entrar')
}
