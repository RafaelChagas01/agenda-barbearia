import 'server-only'

function required(name: string): string {
  const value = process.env[name]
  if (!value) throw new Error(`Variável de ambiente ausente: ${name}`)
  return value
}

export const env = {
  supabaseUrl: () => required('SUPABASE_URL'),
  supabaseKey: () => required('SUPABASE_PUBLISHABLE_KEY'),
  siteUrl: () => process.env.SITE_URL ?? 'http://localhost:3000',
  demoEmail: () => process.env.DEMO_EMAIL ?? '',
  demoPassword: () => process.env.DEMO_PASSWORD ?? '',
}
