'use server'

import { createClient } from '@/lib/supabase/server'
import { bookingErrorMessage, bookingSchema, firstError, slotsSchema } from '@/lib/validation'

export type Booked = { startsAt: string; serviceName: string; shopName: string }

export async function getSlots(input: { slug: string; serviceId: string; day: string }): Promise<string[]> {
  const parsed = slotsSchema.safeParse(input)
  if (!parsed.success) return []

  const supabase = await createClient()
  const { data, error } = await supabase.rpc('available_slots', {
    p_slug: parsed.data.slug,
    p_service_id: parsed.data.serviceId,
    p_day: parsed.data.day,
  })
  if (error || !data) return []
  return data
}

export async function book(input: {
  slug: string
  serviceId: string
  startsAt: string
  name: string
  phone: string
}): Promise<{ error: string } | { booked: Booked }> {
  const parsed = bookingSchema.safeParse(input)
  if (!parsed.success) return { error: firstError(parsed.error) }

  const supabase = await createClient()
  const { data, error } = await supabase.rpc('book_appointment', {
    p_slug: parsed.data.slug,
    p_service_id: parsed.data.serviceId,
    p_starts_at: parsed.data.startsAt,
    p_name: parsed.data.name,
    p_phone: parsed.data.phone,
  })

  if (error || !data?.[0]) return { error: bookingErrorMessage(error?.message) }

  // devolve so o necessario pra tela de confirmacao
  const row = data[0]
  return { booked: { startsAt: row.starts_at, serviceName: row.service_name, shopName: row.shop_name } }
}
