import type { Metadata } from 'next'
import Link from 'next/link'
import { AuthForm } from '@/components/auth-form'
import { DemoButton } from './demo-button'

export const metadata: Metadata = { title: 'Entrar' }

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const { erro } = await searchParams

  return (
    <div className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-5 py-10">
      <Link href="/" className="mb-8 text-lg font-bold">
        Agenda
      </Link>
      <h1 className="mb-6 text-3xl font-bold">Entrar</h1>
      {erro === 'link' && <p className="mb-4 text-sm text-danger">O link de confirmação expirou ou já foi usado.</p>}
      <AuthForm mode="entrar" />
      <p className="mt-4 text-sm text-soft">
        Não tem conta?{' '}
        <Link href="/cadastro" className="text-ink underline">
          Criar conta
        </Link>
      </p>
      <div className="mt-8 border-t border-line pt-6">
        <p className="mb-3 text-sm text-soft">Só quer ver como funciona?</p>
        <DemoButton />
      </div>
    </div>
  )
}
