import { Outlet, useLocation } from 'react-router-dom'
import { Home, LogOut, Package, User } from 'lucide-react'

import { useLogout } from '../features/auth/hooks'
import { useAuthStore } from '../features/auth/store'
import { useNavBadgeCounts } from '../lib/navBadges'

const navItems: { title: string; icon: typeof Home; badgeKey?: string }[] = [
  { title: 'Home', icon: Home },
  { title: 'Orders', icon: Package, badgeKey: 'orders_new' },
  { title: 'Profile', icon: User },
]

function initialsOf(firstName: string, lastName: string): string {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()
}

export default function DashboardLayout() {
  const { pathname } = useLocation()
  const user = useAuthStore((s) => s.user)
  const tenantSlug = useAuthStore((s) => s.tenantSlug)
  const logout = useLogout()
  const badgeCounts = useNavBadgeCounts()

  const name = user ? `${user.firstName} ${user.lastName}`.trim() : 'Account'
  const initials = user ? initialsOf(user.firstName, user.lastName) : '?'
  const subtitle = user?.role?.name ?? user?.email ?? 'Tenant app'

  return (
    <div className="app md:flex-row md:max-w-none">
      <aside className="hidden w-64 shrink-0 flex-col gap-1 border-r border-sidebar-border bg-sidebar p-2 md:flex">
        <div className="flex items-center gap-3 px-2 py-2">
          <img
            src="/logo.png"
            alt="BreezyStall logo"
            className="h-8 w-8 object-contain"
          />
          <span className="text-lg font-bold">BreezyStall</span>
        </div>

        <nav className="flex-1 overflow-y-auto py-1">
          <div className="px-2 pb-1 pt-3 text-[11px] font-medium uppercase tracking-wide text-muted-foreground/70">
            Menu
          </div>
          <div className="flex flex-col gap-1 px-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const active = item.title === 'Home' && pathname === '/'
              return (
                <button
                  key={item.title}
                  type="button"
                  className={`flex w-full items-center gap-2 rounded-md py-2 pl-3 pr-2 text-left text-sm font-medium transition-colors ${
                    active
                      ? 'bg-accent font-medium text-accent-foreground'
                      : 'text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.title}</span>
                  {item.badgeKey && (badgeCounts[item.badgeKey] ?? 0) > 0 && (
                    <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-semibold text-primary-foreground">
                      {(badgeCounts[item.badgeKey] ?? 0) > 99
                        ? '99+'
                        : badgeCounts[item.badgeKey]}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </nav>

        <div className="border-t border-sidebar-border p-2">
          <div className="flex w-full items-center gap-3 rounded-lg p-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-sidebar-accent-foreground">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{name}</p>
              <p className="truncate text-xs text-muted-foreground">
                {subtitle}
              </p>
            </div>
            <button
              type="button"
              className="flex items-center justify-center rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground disabled:opacity-50"
              onClick={() => logout.mutate()}
              disabled={logout.isPending}
              title="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="hidden h-16 items-center justify-between border-b border-border px-6 md:flex">
          <span className="text-sm text-muted-foreground">{tenantSlug}</span>
          <button
            type="button"
            className="flex items-center justify-center rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
            onClick={() => logout.mutate()}
            disabled={logout.isPending}
            title="Sign out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </header>

        <header className="app-header md:hidden">
          <img src="/logo.png" alt="BreezyStall logo" />
          <h1>BreezyStall</h1>
          <p>{user?.role?.name ?? 'Tenant app'}</p>
        </header>

        <main className="app-main md:p-6">
          <Outlet />
        </main>

        <nav className="bottom-nav md:hidden">
          {navItems.map((item) => (
            <button
              key={item.title}
              type="button"
              className={`nav-item${item.title === 'Home' && pathname === '/' ? ' active' : ''}`}
            >
              {item.title}
            </button>
          ))}
        </nav>
      </div>
    </div>
  )
}
