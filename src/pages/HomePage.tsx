import { useAuthStore } from '../features/auth/store'

export default function HomePage() {
  const user = useAuthStore((s) => s.user)

  const name = user ? `${user.firstName} ${user.lastName}`.trim() : 'there'

  return (
    <section className="card">
      <h2>
        Welcome <em>{name}</em>
      </h2>
      <p>Your stalls and orders will appear here.</p>
    </section>
  )
}
