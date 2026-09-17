import type { Metadata } from 'next'
import Link from 'next/link'
import { AuthForm } from '@/components/auth-form'

export const metadata: Metadata = { title: 'Criar conta' }

export default function SignUpPage() {
  return (
    <div className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-5 py-10">
      <Link href="/" className="mb-8 text-lg font-bold">
        Agenda
      </Link>
      <h1 className="mb-2 text-3xl font-bold">Criar conta</h1>
      <p className="mb-6 text-soft">Depois do cadastro você configura sua barbearia em 2 minutos.</p>
      <AuthForm mode="cadastro" />
      <p className="mt-4 text-sm text-soft">
        Já tem conta?{' '}
        <Link href="/entrar" className="text-ink underline">
          Entrar
        </Link>
      </p>
    </div>
  )
}
