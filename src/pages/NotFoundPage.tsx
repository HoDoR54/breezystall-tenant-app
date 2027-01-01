import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <main className="flex min-h-[100svh] flex-col items-center justify-center px-6 py-24 text-center">
      <p className="text-sm font-medium uppercase tracking-widest text-primary">
        Error 404
      </p>
      <h1 className="mt-4 text-4xl font-medium leading-tight sm:text-5xl">
        This page took a{' '}
        <em className="italic text-(--accent-300)">wrong turn.</em>
      </h1>
      <p className="mt-6 max-w-md text-muted-foreground">
        The page you&apos;re looking for doesn&apos;t exist or may have moved.
      </p>
      <Link to="/" className="btn btn-primary mt-10">
        Back to home
      </Link>
    </main>
  )
}
