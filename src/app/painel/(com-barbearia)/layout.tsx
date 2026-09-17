import Link from 'next/link'
import { signOut } from '@/app/actions/auth'
import { requireShop } from '@/lib/shop'
import { NavLinks } from './nav-links'

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { shop } = await requireShop()

  return (
    <div className="min-h-screen">
      <header className="bg-ink text-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3">
          <span className="font-bold">{shop.name}</span>
          <NavLinks />
          <div className="ml-auto flex items-center gap-4 text-sm">
            <Link href={`/b/${shop.slug}`} target="_blank" className="text-white/80 underline-offset-4 hover:text-white hover:underline">
              Página do cliente
            </Link>
            <form action={signOut}>
              <button type="submit" className="text-white/80 hover:text-white">
                Sair
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-5 py-6 md:py-8">{children}</main>
    </div>
  )
}
