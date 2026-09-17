import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col items-start justify-center px-5">
      <h1 className="mb-2 text-2xl font-bold">Página não encontrada</h1>
      <p className="mb-6 text-soft">Confere se o endereço está certo.</p>
      <Link href="/" className="btn">
        Voltar ao início
      </Link>
    </div>
  )
}
