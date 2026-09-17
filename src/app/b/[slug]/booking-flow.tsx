'use client'

import { useState, useTransition } from 'react'
import { addDays, formatDayLong, formatDayShort, formatPrice, formatTime, todayInBrazil, weekdayOf, WEEKDAYS } from '@/lib/format'
import { book, getSlots, type Booked } from './actions'

type Service = { id: string; name: string; duration_minutes: number; price_cents: number }

const DAYS_AHEAD = 14

export function BookingFlow({
  slug,
  shopName,
  services,
  workdays,
}: {
  slug: string
  shopName: string
  services: Service[]
  workdays: number[]
}) {
  const [serviceId, setServiceId] = useState<string | null>(null)
  const [day, setDay] = useState<string | null>(null)
  const [slots, setSlots] = useState<string[] | null>(null)
  const [slot, setSlot] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [booked, setBooked] = useState<Booked | null>(null)
  const [loadingSlots, startLoadingSlots] = useTransition()
  const [saving, startSaving] = useTransition()

  const today = todayInBrazil()
  const days = Array.from({ length: DAYS_AHEAD }, (_, i) => addDays(today, i))
  const service = services.find((s) => s.id === serviceId)

  function choose(nextService: string | null, nextDay: string | null) {
    setServiceId(nextService)
    setDay(nextDay)
    setSlot(null)
    setSlots(null)
    setError(null)
    if (!nextService || !nextDay) return
    startLoadingSlots(async () => {
      setSlots(await getSlots({ slug, serviceId: nextService, day: nextDay }))
    })
  }

  function submit(formData: FormData) {
    if (!serviceId || !slot) return
    setError(null)
    startSaving(async () => {
      const result = await book({
        slug,
        serviceId,
        startsAt: slot,
        name: String(formData.get('name') ?? ''),
        phone: String(formData.get('phone') ?? ''),
      })
      if ('error' in result) {
        setError(result.error)
        if (day) setSlots(await getSlots({ slug, serviceId, day }))
        return
      }
      setBooked(result.booked)
    })
  }

  if (booked) {
    return (
      <div className="card p-6">
        <p className="mb-1 text-sm font-semibold text-ok">Horário marcado</p>
        <h2 className="mb-3 text-2xl font-bold">
          {booked.serviceName}, {formatDayLong(todayInBrazil(new Date(booked.startsAt)))} às {formatTime(booked.startsAt)}
        </h2>
        <p className="mb-5 text-soft">
          Te esperamos na {shopName}. Se não puder ir, avisa a barbearia pelo WhatsApp pra liberar o horário.
        </p>
        <button
          type="button"
          className="btn-quiet"
          onClick={() => {
            setBooked(null)
            choose(null, null)
          }}
        >
          Marcar outro horário
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-8">
      <section>
        <h2 className="mb-3 font-semibold">1. Escolha o serviço</h2>
        <div className="grid gap-2 sm:grid-cols-2">
          {services.map((s) => (
            <label
              key={s.id}
              className="card flex cursor-pointer items-center justify-between gap-3 px-4 py-3 has-checked:border-ink has-checked:ring-1 has-checked:ring-ink"
            >
              <span className="flex items-center gap-3">
                <input type="radio" name="service" value={s.id} checked={serviceId === s.id} onChange={() => choose(s.id, day)} className="accent-ink" />
                <span>
                  <span className="block font-medium">{s.name}</span>
                  <span className="text-sm text-soft">{s.duration_minutes} min</span>
                </span>
              </span>
              <span className="font-semibold tabular-nums">{formatPrice(s.price_cents)}</span>
            </label>
          ))}
        </div>
      </section>

      <section inert={!service} className={service ? '' : 'opacity-40'}>
        <h2 className="mb-3 font-semibold">2. Escolha o dia</h2>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {days.map((d) => {
            const open = workdays.includes(weekdayOf(d))
            const selected = d === day
            return (
              <button
                key={d}
                type="button"
                disabled={!open}
                onClick={() => choose(serviceId, d)}
                aria-pressed={selected}
                className={`min-w-[4.25rem] rounded-md border px-2 py-2 text-center text-sm disabled:cursor-not-allowed disabled:opacity-40 ${
                  selected ? 'border-ink bg-ink text-white' : 'border-line bg-white hover:border-ink'
                }`}
              >
                <span className="block text-xs">{d === today ? 'hoje' : WEEKDAYS[weekdayOf(d)].slice(0, 3).toLowerCase()}</span>
                <span className="font-semibold">{formatDayShort(d)}</span>
              </button>
            )
          })}
        </div>
      </section>

      {service && day && (
        <section>
          <h2 className="mb-3 font-semibold">3. Escolha o horário</h2>
          {loadingSlots || slots === null ? (
            <p className="text-soft">Buscando horários...</p>
          ) : slots.length === 0 ? (
            <p className="text-soft">Não tem horário livre nesse dia. Tenta outro.</p>
          ) : (
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
              {slots.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSlot(s)}
                  aria-pressed={slot === s}
                  className={`rounded-md border py-2 text-sm font-medium tabular-nums ${
                    slot === s ? 'border-ink bg-ink text-white' : 'border-line bg-white hover:border-ink'
                  }`}
                >
                  {formatTime(s)}
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {service && slot && (
        <section>
          <h2 className="mb-3 font-semibold">4. Seus dados</h2>
          <form action={submit} className="card flex flex-col gap-4 p-4">
            <p className="text-sm text-soft">
              {service.name} · {formatDayLong(day!)} às {formatTime(slot)} · {formatPrice(service.price_cents)}
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className="label">
                  Nome
                </label>
                <input id="name" name="name" required minLength={2} maxLength={60} autoComplete="name" className="field" />
              </div>
              <div>
                <label htmlFor="phone" className="label">
                  WhatsApp
                </label>
                <input id="phone" name="phone" required inputMode="tel" autoComplete="tel" maxLength={16} placeholder="(31) 99999-0000" className="field" />
              </div>
            </div>
            {error && (
              <p role="alert" className="text-sm text-danger">
                {error}
              </p>
            )}
            <button type="submit" className="btn self-start" disabled={saving}>
              {saving ? 'Marcando...' : 'Confirmar horário'}
            </button>
          </form>
        </section>
      )}
    </div>
  )
}
