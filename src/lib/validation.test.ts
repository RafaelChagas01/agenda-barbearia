import { describe, expect, it } from 'vitest'
import { bookingErrorMessage, bookingSchema, credentialsSchema, serviceSchema, shopSchema, statusSchema } from './validation'

const shop = {
  name: 'Barbearia Navalha',
  slug: 'navalha',
  phone: '(31) 3456-7890',
  address: '',
  opens_at: '09:00',
  closes_at: '19:00',
  slot_minutes: '30',
  workdays: ['2', '3'],
}

describe('shopSchema', () => {
  it('aceita e normaliza', () => {
    const result = shopSchema.parse(shop)
    expect(result.phone).toBe('3134567890')
    expect(result.slot_minutes).toBe(30)
    expect(result.workdays).toEqual([2, 3])
  })

  it.each([
    [{ slug: 'Com Espaco' }],
    [{ slug: '-comeca-com-hifen' }],
    [{ phone: '1234' }],
    [{ opens_at: '19:00', closes_at: '09:00' }],
    [{ slot_minutes: '25' }],
    [{ workdays: [] }],
    [{ workdays: ['9'] }],
  ])('recusa %o', (change) => {
    expect(shopSchema.safeParse({ ...shop, ...change }).success).toBe(false)
  })
})

describe('serviceSchema', () => {
  it('le preco no formato brasileiro', () => {
    expect(serviceSchema.parse({ name: 'Corte', duration_minutes: '30', price: '1.250,50' }).price).toBe(1250.5)
  })

  it('recusa preco invalido ou duracao fora do limite', () => {
    expect(serviceSchema.safeParse({ name: 'Corte', duration_minutes: '30', price: 'abc' }).success).toBe(false)
    expect(serviceSchema.safeParse({ name: 'Corte', duration_minutes: '5', price: '10' }).success).toBe(false)
  })
})

describe('bookingSchema', () => {
  const booking = {
    slug: 'navalha',
    serviceId: '0b9a4e0c-5f3c-4b8e-9a51-8f3a2f1f6c11',
    startsAt: '2026-09-18T12:30:00+00:00',
    name: 'João da Silva',
    phone: '(31) 99999-0000',
  }

  it('aceita nome com acento e limpa o telefone', () => {
    expect(bookingSchema.parse(booking).phone).toBe('31999990000')
  })

  it.each([[{ name: '<script>' }], [{ phone: '999' }], [{ serviceId: '1 or 1=1' }], [{ slug: '../admin' }], [{ startsAt: 'amanha' }]])(
    'recusa %o',
    (change) => {
      expect(bookingSchema.safeParse({ ...booking, ...change }).success).toBe(false)
    },
  )
})

describe('outros', () => {
  it('status so aceita valores conhecidos', () => {
    expect(statusSchema.safeParse({ id: '0b9a4e0c-5f3c-4b8e-9a51-8f3a2f1f6c11', status: 'apagado' }).success).toBe(false)
  })

  it('senha minima', () => {
    expect(credentialsSchema.safeParse({ email: 'a@b.com', password: '123' }).success).toBe(false)
    expect(credentialsSchema.parse({ email: '  A@B.com ', password: '12345678' }).email).toBe('a@b.com')
  })

  it('traduz erros do banco sem vazar detalhe interno', () => {
    expect(bookingErrorMessage('horario_indisponivel')).toContain('ocupado')
    expect(bookingErrorMessage('duplicate key value violates unique constraint')).toBe('Não deu pra agendar agora. Tenta de novo.')
  })
})
