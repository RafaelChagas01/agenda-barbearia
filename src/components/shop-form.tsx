'use client'

import { useActionState, useState } from 'react'
import type { FormState } from '@/app/actions/auth'
import type { Tables } from '@/lib/database.types'
import { WEEKDAYS, formatPhone, shortTime, slugify } from '@/lib/format'
import { FormMessage, SubmitButton } from './forms'

type Props = {
  action: (prev: FormState, formData: FormData) => Promise<FormState>
  shop?: Tables<'shops'>
  submitLabel: string
}

export function ShopForm({ action, shop, submitLabel }: Props) {
  const [state, formAction] = useActionState(action, {})
  const [slug, setSlug] = useState(shop?.slug ?? '')
  const [slugTouched, setSlugTouched] = useState(Boolean(shop))
  const workdays = shop?.workdays ?? [2, 3, 4, 5, 6]

  return (
    <form action={formAction} className="card flex flex-col gap-5 p-5 md:p-6">
      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="name" className="label">
            Nome da barbearia
          </label>
          <input
            id="name"
            name="name"
            required
            maxLength={60}
            defaultValue={shop?.name}
            className="field"
            onChange={(e) => !slugTouched && setSlug(slugify(e.target.value))}
          />
        </div>
        <div>
          <label htmlFor="slug" className="label">
            Endereço da página
          </label>
          <div className="flex items-center rounded-md border border-line bg-white focus-within:border-ink">
            <span className="pl-3 text-sm text-soft">/b/</span>
            <input
              id="slug"
              name="slug"
              required
              maxLength={40}
              value={slug}
              onChange={(e) => {
                setSlugTouched(true)
                setSlug(e.target.value.toLowerCase())
              }}
              className="w-full bg-transparent px-1 py-2 text-[15px] outline-none"
            />
          </div>
        </div>
        <div>
          <label htmlFor="phone" className="label">
            WhatsApp da barbearia
          </label>
          <input id="phone" name="phone" inputMode="tel" maxLength={16} defaultValue={shop?.phone ? formatPhone(shop.phone) : ''} className="field" />
        </div>
        <div>
          <label htmlFor="address" className="label">
            Endereço
          </label>
          <input id="address" name="address" maxLength={120} defaultValue={shop?.address ?? ''} className="field" />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <label htmlFor="opens_at" className="label">
            Abre às
          </label>
          <input id="opens_at" name="opens_at" type="time" required defaultValue={shortTime(shop?.opens_at ?? '09:00')} className="field" />
        </div>
        <div>
          <label htmlFor="closes_at" className="label">
            Fecha às
          </label>
          <input id="closes_at" name="closes_at" type="time" required defaultValue={shortTime(shop?.closes_at ?? '19:00')} className="field" />
        </div>
        <div>
          <label htmlFor="slot_minutes" className="label">
            Intervalo da agenda
          </label>
          <select id="slot_minutes" name="slot_minutes" defaultValue={shop?.slot_minutes ?? 30} className="field">
            {[15, 20, 30, 45, 60].map((m) => (
              <option key={m} value={m}>
                a cada {m} min
              </option>
            ))}
          </select>
        </div>
      </div>

      <fieldset>
        <legend className="label">Dias que abre</legend>
        <div className="flex flex-wrap gap-2">
          {WEEKDAYS.map((day, index) => (
            <label key={day} className="flex cursor-pointer items-center gap-2 rounded-md border border-line bg-white px-3 py-1.5 text-sm has-checked:border-ink has-checked:bg-ink has-checked:text-white">
              <input type="checkbox" name="workdays" value={index} defaultChecked={workdays.includes(index)} className="sr-only" />
              {day}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center gap-4">
        <SubmitButton pending="Salvando...">{submitLabel}</SubmitButton>
        <FormMessage state={state} />
      </div>
    </form>
  )
}
