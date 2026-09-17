import type { Metadata } from 'next'
import Link from 'next/link'
import type { AppointmentStatus } from '@/lib/database.types'
import {
  TIME_ZONE,
  addDays,
  dayInBrazil,
  formatDayLong,
  formatDayShort,
  formatPhone,
  formatPrice,
  formatTime,
  todayInBrazil,
  weekdayOf,
} from '@/lib/format'
import { requireShop } from '@/lib/shop'
import { createClient } from '@/lib/supabase/server'
import { setAppointmentStatus } from '../actions'

export const metadata: Metadata = { title: 'Agenda' }

const STATUS_LABEL: Record<AppointmentStatus, string> = {
  confirmado: 'Confirmado',
  concluido: 'Atendido',
  cancelado: 'Cancelado',
}

function utcRangeOfDay(day: string) {
  // Brasilia nao tem horario de verao desde 2019: -03:00 fixo
  return { from: `${day}T00:00:00-03:00`, to: `${addDays(day, 1)}T00:00:00-03:00` }
}

export default async function AgendaPage({ searchParams }: { searchParams: Promise<{ dia?: string }> }) {
  const { shop } = await requireShop()
  const today = todayInBrazil()
  const { dia } = await searchParams
  const day = dia && /^\d{4}-\d{2}-\d{2}$/.test(dia) && !Number.isNaN(Date.parse(dia)) ? dia : today

  const weekStart = day
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))
  const range = { from: utcRangeOfDay(weekDays[0]).from, to: utcRangeOfDay(weekDays[6]).to }

  const supabase = await createClient()
  const { data: appointments } = await supabase
    .from('appointments')
    .select('id, customer_name, customer_phone, starts_at, ends_at, status, services(name, price_cents)')
    .eq('shop_id', shop.id)
    .gte('starts_at', range.from)
    .lt('starts_at', range.to)
    .order('starts_at')

  const all = appointments ?? []
  const ofDay = all.filter((a) => dayInBrazil(a.starts_at) === day)
  const active = ofDay.filter((a) => a.status !== 'cancelado')
  const expected = active.reduce((sum, a) => sum + (a.services?.price_cents ?? 0), 0)
  const countByDay = (d: string) => all.filter((a) => a.status !== 'cancelado' && dayInBrazil(a.starts_at) === d).length
  const closed = !shop.workdays.includes(weekdayOf(day))

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold first-letter:uppercase">{formatDayLong(day)}</h1>
          <p className="text-soft">
            {closed
              ? 'A barbearia não abre nesse dia.'
              : active.length === 0
                ? 'Nenhum horário marcado.'
                : `${active.length} ${active.length === 1 ? 'atendimento' : 'atendimentos'}, ${formatPrice(expected)} previstos`}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href={`/painel?dia=${addDays(day, -1)}`} className="btn-quiet" aria-label="Dia anterior">
            ←
          </Link>
          {day !== today && (
            <Link href="/painel" className="btn-quiet">
              Hoje
            </Link>
          )}
          <Link href={`/painel?dia=${addDays(day, 1)}`} className="btn-quiet" aria-label="Próximo dia">
            →
          </Link>
        </div>
      </div>

      <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
        {weekDays.map((d) => {
          const count = countByDay(d)
          const selected = d === day
          return (
            <Link
              key={d}
              href={`/painel?dia=${d}`}
              className={`min-w-[4.5rem] rounded-md border px-3 py-2 text-center text-sm ${
                selected ? 'border-ink bg-ink text-white' : 'border-line bg-white hover:border-ink'
              }`}
            >
              <span className="block font-semibold">{formatDayShort(d)}</span>
              <span className={selected ? 'text-white/75' : 'text-soft'}>{count === 0 ? 'livre' : `${count} marc.`}</span>
            </Link>
          )
        })}
      </div>

      {ofDay.length === 0 ? (
        <div className="card p-8 text-center text-soft">
          Quando alguém marcar pelo link <span className="font-medium text-ink">/b/{shop.slug}</span>, o horário aparece aqui.
        </div>
      ) : (
        <ul className="card divide-y divide-line">
          {ofDay.map((a) => {
            const cancelled = a.status === 'cancelado'
            return (
              <li key={a.id} className={`flex flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3 ${cancelled ? 'text-soft' : ''}`}>
                <span className="w-24 font-semibold tabular-nums">
                  {formatTime(a.starts_at)}
                  <span className="font-normal text-soft">–{formatTime(a.ends_at)}</span>
                </span>
                <div className="min-w-[10rem] flex-1">
                  <p className={`font-medium ${cancelled ? 'line-through' : ''}`}>{a.customer_name}</p>
                  <p className="text-sm text-soft">
                    {a.services?.name} ·{' '}
                    <a href={`https://wa.me/55${a.customer_phone}`} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline">
                      {formatPhone(a.customer_phone)}
                    </a>
                  </p>
                </div>
                <span
                  className={`rounded px-2 py-0.5 text-xs font-semibold ${
                    a.status === 'concluido' ? 'bg-ok/10 text-ok' : cancelled ? 'bg-danger/10 text-danger' : 'bg-brass-light text-brass'
                  }`}
                >
                  {STATUS_LABEL[a.status]}
                </span>
                <form action={setAppointmentStatus} className="flex gap-2">
                  <input type="hidden" name="id" value={a.id} />
                  {a.status === 'confirmado' ? (
                    <>
                      <button name="status" value="concluido" className="btn-quiet">
                        Atendido
                      </button>
                      <button name="status" value="cancelado" className="btn-quiet">
                        Cancelar
                      </button>
                    </>
                  ) : (
                    <button name="status" value="confirmado" className="btn-quiet">
                      Desfazer
                    </button>
                  )}
                </form>
              </li>
            )
          })}
        </ul>
      )}
      <p className="mt-3 text-xs text-soft">Horários em {TIME_ZONE.replace('_', ' ')}.</p>
    </div>
  )
}
