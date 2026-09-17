import type { Metadata } from 'next'
import { Hanken_Grotesk } from 'next/font/google'
import { headers } from 'next/headers'
import './globals.css'

const hanken = Hanken_Grotesk({ subsets: ['latin'], variable: '--font-hanken', display: 'swap' })

export const metadata: Metadata = {
  title: { default: 'Agenda para barbearia', template: '%s | Agenda para barbearia' },
  description: 'Agendamento online para barbearias: o cliente marca pelo link e o barbeiro acompanha tudo num painel.',
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // le os headers pra renderizar dinamicamente e aplicar o nonce da CSP
  await headers()

  return (
    <html lang="pt-BR" className={hanken.variable}>
      <body className="min-h-screen font-sans antialiased">{children}</body>
    </html>
  )
}
