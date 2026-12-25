import { useAuthStore } from '../features/auth/store'
import { useLogout } from '../features/auth/hooks'

export default function HomePage() {
  const user = useAuthStore((s) => s.user)
  const logout = useLogout()

  const name = user ? `${user.firstName} ${user.lastName}`.trim() : 'there'

  return (
    <div className="app">
      <header className="app-header">
        <img src="/logo.png" alt="BreezyStall logo" />
        <h1>BreezyStall</h1>
        <p>{user?.role?.name ?? 'Tenant app'}</p>
      </header>

      <main className="app-main">
        <section className="card">
          <h2>
            Welcome <em>{name}</em>
          </h2>
          <p>Your stalls and orders will appear here.</p>
          <button
            type="button"
            className="card-cta"
            onClick={() => logout.mutate()}
            disabled={logout.isPending}
          >
            Sign out
          </button>
        </section>
      </main>

      <nav className="bottom-nav">
        <button type="button" className="nav-item active">Home</button>
        <button type="button" className="nav-item">Orders</button>
        <button type="button" className="nav-item">Profile</button>
      </nav>
    </div>
  )
}
