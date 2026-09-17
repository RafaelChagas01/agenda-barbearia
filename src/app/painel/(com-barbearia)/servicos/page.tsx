import type { Metadata } from 'next'
import { requireShop } from '@/lib/shop'
import { createClient } from '@/lib/supabase/server'
import { toggleService } from '../../actions'
import { ServiceForm } from './service-form'

export const metadata: Metadata = { title: 'Serviços' }

export default async function ServicesPage() {
  const { shop } = await requireShop()
  const supabase = await createClient()
  const { data: services } = await supabase
    .from('services')
    .select('*')
    .eq('shop_id', shop.id)
    .order('active', { ascending: false })
    .order('created_at')

  return (
    <div className="max-w-3xl">
      <h1 className="mb-1 text-2xl font-bold">Serviços</h1>
      <p className="mb-6 text-soft">A duração define quanto espaço cada serviço ocupa na agenda. Serviço pausado some da página do cliente.</p>

      <div className="flex flex-col gap-3">
        {(services ?? []).map((service) => (
          <div key={service.id} className={`card p-4 ${service.active ? '' : 'opacity-70'}`}>
            <ServiceForm service={service} />
            <form action={toggleService} className="mt-3 border-t border-line pt-3">
              <input type="hidden" name="id" value={service.id} />
              <input type="hidden" name="active" value={String(!service.active)} />
              <button type="submit" className="text-sm text-soft underline-offset-2 hover:text-ink hover:underline">
                {service.active ? 'Pausar serviço' : 'Voltar a oferecer'}
              </button>
            </form>
          </div>
        ))}
      </div>

      <h2 className="mt-8 mb-3 text-lg font-semibold">Novo serviço</h2>
      <div className="card p-4">
        <ServiceForm />
      </div>
    </div>
  )
}
