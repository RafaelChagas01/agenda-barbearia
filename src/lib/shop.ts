import 'server-only'
import { redirect } from 'next/navigation'
import { cache } from 'react'
import { createClient, getUserId } from '@/lib/supabase/server'

/** Barbearia do usuario logado. Redireciona se nao estiver logado. */
export const getOwnShop = cache(async () => {
  const userId = await getUserId()
  if (!userId) redirect('/entrar')

  const supabase = await createClient()
  const { data: shop } = await supabase.from('shops').select('*').eq('owner_id', userId).maybeSingle()
  return { userId, shop }
})

export async function requireShop() {
  const { userId, shop } = await getOwnShop()
  if (!shop) redirect('/painel/comecar')
  return { userId, shop }
}
