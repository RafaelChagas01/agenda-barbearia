import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import { WEEKDAYS, formatPhone, shortTime } from '@/lib/format'
import { createClient } from '@/lib/supabase/server'
import { BookingFlow } from './booking-flow'

const loadShop = cache(async (slug: string) => {
  if (!/^[a-z0-9-]{3,40}$/.test(slug)) return null
  const supabase = await createClient()
  const { data } = await supabase
    .from('shops')
    .select('name, slug, phone, address, opens_at, closes_at, workdays, services(id, name, duration_minutes, price_cents, active)')
    .eq('slug', slug)
    .maybeSingle()
  return data
})

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const shop = await loadShop((await params).slug)
  return shop ? { title: `Agendar na ${shop.name}` } : { title: 'Barbearia não encontrada' }
}

function daysLabel(workdays: number[]) {
  const sorted = [...workdays].sort()
  return sorted.map((d) => WEEKDAYS[d].slice(0, 3).toLowerCase()).join(', ')
}

export default async function BookingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const shop = await loadShop(slug)
  if (!shop) notFound()

  const services = shop.services
    .filter((s) => s.active)
    .sort((a, b) => a.price_cents - b.price_cents)
    .map(({ id, name, duration_minutes, price_cents }) => ({ id, name, duration_minutes, price_cents }))

  return (
    <div className="mx-auto max-w-2xl px-5 py-8 md:py-12">
      <header className="mb-8">
        <h1 className="text-3xl font-bold">{shop.name}</h1>
        <p className="mt-1 text-soft">
          {daysLabel(shop.workdays)}, das {shortTime(shop.opens_at)} às {shortTime(shop.closes_at)}
        </p>
        {(shop.address || shop.phone) && (
          <p className="mt-1 text-sm text-soft">
            {shop.address}
            {shop.address && shop.phone && ' · '}
            {shop.phone && formatPhone(shop.phone)}
          </p>
        )}
      </header>

      {services.length === 0 ? (
        <p className="card p-6 text-soft">Essa barbearia ainda não abriu a agenda online.</p>
      ) : (
        <BookingFlow slug={shop.slug} shopName={shop.name} services={services} workdays={shop.workdays} />
      )}
    </div>
  )
}
