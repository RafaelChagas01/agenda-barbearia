'use client'

import { useActionState, useRef } from 'react'
import { FormMessage, SubmitButton } from '@/components/forms'
import type { Tables } from '@/lib/database.types'
import { saveService } from '../../actions'

export function ServiceForm({ service }: { service?: Tables<'services'> }) {
  const formRef = useRef<HTMLFormElement>(null)
  const [state, action] = useActionState(async (prev: { error?: string; ok?: string }, formData: FormData) => {
    const result = await saveService(prev, formData)
    if (!service && result.ok) formRef.current?.reset()
    return result
  }, {})
  const key = service?.id ?? 'novo'

  return (
    <form ref={formRef} action={action} className="grid items-end gap-3 sm:grid-cols-[1fr_7rem_7rem_auto]">
      {service && <input type="hidden" name="id" value={service.id} />}
      <div>
        <label htmlFor={`name-${key}`} className="label">
          Nome
        </label>
        <input id={`name-${key}`} name="name" required maxLength={50} defaultValue={service?.name} className="field" />
      </div>
      <div>
        <label htmlFor={`duration-${key}`} className="label">
          Minutos
        </label>
        <input
          id={`duration-${key}`}
          name="duration_minutes"
          type="number"
          min={10}
          max={240}
          step={5}
          required
          defaultValue={service?.duration_minutes ?? 30}
          className="field"
        />
      </div>
      <div>
        <label htmlFor={`price-${key}`} className="label">
          Preço (R$)
        </label>
        <input
          id={`price-${key}`}
          name="price"
          inputMode="decimal"
          required
          maxLength={9}
          defaultValue={service ? (service.price_cents / 100).toFixed(2).replace('.', ',') : ''}
          placeholder="50,00"
          className="field"
        />
      </div>
      <SubmitButton pending="..." className="btn-quiet h-[42px] px-4!">
        {service ? 'Salvar' : 'Adicionar'}
      </SubmitButton>
      <div className="sm:col-span-4">
        <FormMessage state={state} />
      </div>
    </form>
  )
}
