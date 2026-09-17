import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { ShopForm } from '@/components/shop-form'
import { getOwnShop } from '@/lib/shop'
import { createShop } from '../actions'

export const metadata: Metadata = { title: 'Configurar barbearia' }

export default async function StartPage() {
  const { shop } = await getOwnShop()
  if (shop) redirect('/painel')

  return (
    <div className="mx-auto max-w-3xl px-5 py-10">
      <h1 className="mb-2 text-2xl font-bold">Vamos configurar sua barbearia</h1>
      <p className="mb-6 text-soft">Dá pra mudar tudo isso depois em Configurações.</p>
      <ShopForm action={createShop} submitLabel="Continuar" />
    </div>
  )
}
