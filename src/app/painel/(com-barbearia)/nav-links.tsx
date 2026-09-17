'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const LINKS = [
  { href: '/painel', label: 'Agenda' },
  { href: '/painel/servicos', label: 'Serviços' },
  { href: '/painel/configuracoes', label: 'Configurações' },
]

export function NavLinks() {
  const pathname = usePathname()
  return (
    <nav className="flex gap-1 text-sm">
      {LINKS.map((link) => {
        const active = pathname === link.href
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? 'page' : undefined}
            className={`rounded px-2.5 py-1 ${active ? 'bg-white/15 text-white' : 'text-white/75 hover:text-white'}`}
          >
            {link.label}
          </Link>
        )
      })}
    </nav>
  )
}
