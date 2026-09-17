import { describe, expect, it } from 'vitest'
import { addDays, dayInBrazil, formatPhone, formatPrice, formatTime, slugify, todayInBrazil, weekdayOf } from './format'

describe('format', () => {
  it('formata telefone com e sem nono digito', () => {
    expect(formatPhone('31999990000')).toBe('(31) 99999-0000')
    expect(formatPhone('3134567890')).toBe('(31) 3456-7890')
  })

  it('formata preco em reais', () => {
    expect(formatPrice(5000).replace(/\s/g, ' ')).toBe('R$ 50,00')
  })

  it('gera slug sem acento', () => {
    expect(slugify('  Barbearia São João!! ')).toBe('barbearia-sao-joao')
    expect(slugify('a'.repeat(60))).toHaveLength(40)
  })

  it('usa o dia de Brasilia, nao o UTC', () => {
    // 01:30 UTC ainda e dia anterior em Brasilia
    expect(todayInBrazil(new Date('2026-09-17T01:30:00Z'))).toBe('2026-09-16')
    expect(dayInBrazil('2026-09-17T02:59:00Z')).toBe('2026-09-16')
    expect(dayInBrazil('2026-09-17T03:00:00Z')).toBe('2026-09-17')
  })

  it('soma dias atravessando mes e ano', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02')
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
  })

  it('dia da semana e horario', () => {
    expect(weekdayOf('2026-09-16')).toBe(3)
    expect(formatTime('2026-09-18T12:30:00Z')).toBe('09:30')
  })
})
