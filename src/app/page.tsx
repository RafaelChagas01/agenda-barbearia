import Link from 'next/link'
import { DemoButton } from '@/app/entrar/demo-button'

export default function Home() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-8 md:py-14">
      <header className="mb-14 flex items-center justify-between">
        <span className="text-lg font-bold">Agenda</span>
        <nav className="flex items-center gap-4 text-[15px]">
          <Link href="/entrar" className="hover:underline">
            Entrar
          </Link>
          <Link href="/cadastro" className="btn-quiet">
            Criar conta
          </Link>
        </nav>
      </header>

      <section className="grid items-start gap-10 md:grid-cols-[1.1fr_1fr]">
        <div>
          <h1 className="mb-5 text-4xl leading-tight font-bold md:text-5xl">
            Sua barbearia com horário marcado, sem ficar respondendo mensagem o dia todo.
          </h1>
          <p className="mb-8 max-w-xl text-lg text-soft">
            O cliente escolhe o serviço e o horário por um link. Você vê a agenda do dia no celular, marca quem já foi atendido e
            ninguém consegue pegar um horário que já está ocupado.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <DemoButton />
            <Link href="/b/navalha" className="btn-quiet px-4! py-2! text-[15px]!">
              Ver a página do cliente
            </Link>
          </div>
          <p className="mt-4 text-sm text-soft">
            A demonstração usa a Barbearia Navalha, uma barbearia de exemplo. Os dados voltam ao original toda madrugada.
          </p>
        </div>

        <div className="card p-5">
          <p className="mb-3 text-sm font-semibold text-soft">Hoje na Navalha</p>
          <ul className="divide-y divide-line text-[15px]">
            {[
              ['09:30', 'Diego Almeida', 'Corte'],
              ['10:00', 'Paulo Henrique Rocha', 'Corte e barba'],
              ['14:00', 'Renato Siqueira', 'Barba'],
              ['16:30', 'Lucas Fonseca', 'Corte'],
            ].map(([time, name, service]) => (
              <li key={time} className="flex items-baseline gap-4 py-2.5">
                <span className="w-12 font-semibold tabular-nums">{time}</span>
                <span className="flex-1">{name}</span>
                <span className="text-sm text-soft">{service}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mt-16 grid gap-8 border-t border-line pt-10 md:grid-cols-2">
        <div>
          <h2 className="mb-2 text-lg font-semibold">Pro cliente</h2>
          <p className="text-soft">
            Um link pra colocar no Instagram e no WhatsApp. Mostra só os horários livres de verdade, já descontando a duração de cada
            serviço.
          </p>
        </div>
        <div>
          <h2 className="mb-2 text-lg font-semibold">Pro barbeiro</h2>
          <p className="text-soft">
            Agenda por dia, contato do cliente a um toque, serviços e preços editáveis, horário de funcionamento e dias de folga.
          </p>
        </div>
      </section>

      <footer className="mt-16 border-t border-line pt-6 text-sm text-soft">
        Projeto de portfólio de{' '}
        <a href="https://github.com/RafaelChagas01/agenda-barbearia" className="underline" rel="noopener noreferrer" target="_blank">
          Rafael Chagas
        </a>
        . Next.js, TypeScript e Supabase.
      </footer>
    </div>
  )
}
