import { z } from 'zod'
import { onlyDigits } from './format'

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Horário inválido')

export const credentialsSchema = z.object({
  email: z.string().trim().toLowerCase().max(120).pipe(z.email('Email inválido')),
  password: z.string().min(8, 'A senha precisa ter pelo menos 8 caracteres').max(72),
})

export const shopSchema = z
  .object({
    name: z.string().trim().min(2, 'Nome muito curto').max(60),
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .min(3, 'Endereço muito curto')
      .max(40)
      .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Use só letras minúsculas, números e hífen'),
    phone: z
      .string()
      .transform(onlyDigits)
      .refine((v) => v === '' || /^\d{10,11}$/.test(v), 'Telefone com DDD, 10 ou 11 números'),
    address: z.string().trim().max(120),
    opens_at: time,
    closes_at: time,
    slot_minutes: z.coerce.number().pipe(z.union([z.literal(15), z.literal(20), z.literal(30), z.literal(45), z.literal(60)])),
    workdays: z.array(z.coerce.number().int().min(0).max(6)).min(1, 'Escolha pelo menos um dia'),
  })
  .refine((v) => v.opens_at < v.closes_at, { message: 'O horário de abertura precisa ser antes do fechamento', path: ['closes_at'] })

export const serviceSchema = z.object({
  name: z.string().trim().min(2, 'Nome muito curto').max(50),
  duration_minutes: z.coerce.number().int().min(10, 'Mínimo 10 minutos').max(240, 'Máximo 4 horas'),
  price: z
    .string()
    .trim()
    .transform((v) => Number(v.replace(/\./g, '').replace(',', '.')))
    .pipe(z.number('Preço inválido').min(0, 'Preço inválido').max(10000, 'Preço muito alto')),
})

export const statusSchema = z.object({
  id: z.uuid(),
  status: z.enum(['confirmado', 'concluido', 'cancelado']),
})

export const bookingSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]{3,40}$/),
  serviceId: z.uuid(),
  startsAt: z.iso.datetime({ offset: true }),
  name: z
    .string()
    .trim()
    .min(2, 'Digite seu nome')
    .max(60)
    .regex(/^[\p{L} .'-]+$/u, 'Use só letras no nome'),
  phone: z.string().transform(onlyDigits).refine((v) => /^\d{10,11}$/.test(v), 'WhatsApp com DDD'),
})

export const slotsSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]{3,40}$/),
  serviceId: z.uuid(),
  day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
})

export function firstError(error: z.ZodError) {
  return error.issues[0]?.message ?? 'Dados inválidos'
}

const BOOKING_ERRORS: Record<string, string> = {
  barbearia_nao_encontrada: 'Barbearia não encontrada.',
  servico_invalido: 'Esse serviço não está mais disponível.',
  nome_invalido: 'Confere o seu nome.',
  telefone_invalido: 'Confere o número de WhatsApp.',
  horario_indisponivel: 'Esse horário acabou de ser ocupado. Escolhe outro.',
  limite_por_telefone: 'Esse número já tem 3 horários marcados. Fala direto com a barbearia.',
  muitas_tentativas: 'Muitos agendamentos seguidos. Tenta de novo em alguns minutos.',
}

export function bookingErrorMessage(dbMessage: string | undefined) {
  return (dbMessage && BOOKING_ERRORS[dbMessage]) || 'Não deu pra agendar agora. Tenta de novo.'
}
