import type { Metadata } from 'next'
import { ShopForm } from '@/components/shop-form'
import { requireShop } from '@/lib/shop'
import { updateShop } from '../../actions'

export const metadata: Metadata = { title: 'Configurações' }

export default async function SettingsPage() {
  const { shop } = await requireShop()
  return (
    <div className="max-w-3xl">
      <h1 className="mb-1 text-2xl font-bold">Configurações</h1>
      <p className="mb-6 text-soft">Mudanças no horário valem pros próximos agendamentos. Quem já marcou continua marcado.</p>
      <ShopForm action={updateShop} shop={shop} submitLabel="Salvar" />
    </div>
  )
}
