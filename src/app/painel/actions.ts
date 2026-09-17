'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import type { FormState } from '@/app/actions/auth'
import { getOwnShop, requireShop } from '@/lib/shop'
import { createClient } from '@/lib/supabase/server'
import { firstError, serviceSchema, shopSchema, statusSchema } from '@/lib/validation'

function readShopForm(formData: FormData) {
  return shopSchema.safeParse({
    name: formData.get('name'),
    slug: formData.get('slug'),
    phone: formData.get('phone') ?? '',
    address: formData.get('address') ?? '',
    opens_at: formData.get('opens_at'),
    closes_at: formData.get('closes_at'),
    slot_minutes: formData.get('slot_minutes'),
    workdays: formData.getAll('workdays'),
  })
}

function shopFields(data: NonNullable<ReturnType<typeof readShopForm>['data']>) {
  return {
    name: data.name,
    slug: data.slug,
    phone: data.phone || null,
    address: data.address || null,
    opens_at: data.opens_at,
    closes_at: data.closes_at,
    slot_minutes: data.slot_minutes,
    workdays: [...new Set(data.workdays)].sort(),
  }
}

export async function createShop(_prev: FormState, formData: FormData): Promise<FormState> {
  const { userId, shop } = await getOwnShop()
  if (shop) redirect('/painel')

  const parsed = readShopForm(formData)
  if (!parsed.success) return { error: firstError(parsed.error) }

  const supabase = await createClient()
  const { error } = await supabase.from('shops').insert({ ...shopFields(parsed.data), owner_id: userId })
  if (error?.code === '23505') return { error: 'Esse endereço já está em uso. Escolhe outro.' }
  if (error) return { error: 'Não foi possível salvar.' }

  redirect('/painel/servicos')
}

export async function updateShop(_prev: FormState, formData: FormData): Promise<FormState> {
  const { shop } = await requireShop()
  const parsed = readShopForm(formData)
  if (!parsed.success) return { error: firstError(parsed.error) }

  const supabase = await createClient()
  const { error } = await supabase.from('shops').update(shopFields(parsed.data)).eq('id', shop.id)
  if (error?.code === '23505') return { error: 'Esse endereço já está em uso. Escolhe outro.' }
  if (error) return { error: 'Não foi possível salvar.' }

  revalidatePath('/painel', 'layout')
  return { ok: 'Salvo.' }
}

export async function saveService(_prev: FormState, formData: FormData): Promise<FormState> {
  const { shop } = await requireShop()
  const parsed = serviceSchema.safeParse({
    name: formData.get('name'),
    duration_minutes: formData.get('duration_minutes'),
    price: formData.get('price'),
  })
  if (!parsed.success) return { error: firstError(parsed.error) }

  const fields = {
    name: parsed.data.name,
    duration_minutes: parsed.data.duration_minutes,
    price_cents: Math.round(parsed.data.price * 100),
  }

  const supabase = await createClient()
  const id = formData.get('id')
  const { error } =
    typeof id === 'string' && id
      ? await supabase.from('services').update(fields).eq('id', id).eq('shop_id', shop.id)
      : await supabase.from('services').insert({ ...fields, shop_id: shop.id })
  if (error) return { error: 'Não foi possível salvar o serviço.' }

  revalidatePath('/painel/servicos')
  return { ok: 'Salvo.' }
}

export async function toggleService(formData: FormData) {
  const { shop } = await requireShop()
  const id = String(formData.get('id') ?? '')
  const active = formData.get('active') === 'true'

  const supabase = await createClient()
  await supabase.from('services').update({ active }).eq('id', id).eq('shop_id', shop.id)
  revalidatePath('/painel/servicos')
}

export async function setAppointmentStatus(formData: FormData) {
  const { shop } = await requireShop()
  const parsed = statusSchema.safeParse({ id: formData.get('id'), status: formData.get('status') })
  if (!parsed.success) return

  const supabase = await createClient()
  await supabase.from('appointments').update({ status: parsed.data.status }).eq('id', parsed.data.id).eq('shop_id', shop.id)
  revalidatePath('/painel')
}
