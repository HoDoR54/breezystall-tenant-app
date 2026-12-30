import { Home, User, type LucideIcon } from 'lucide-react'

export interface NavItem {
  title: string
  to: string
  icon: LucideIcon
  /** Match only the exact path (used for the home route). */
  end?: boolean
  /** Permission required to see this item. Omit for always-visible items. */
  permission?: string | string[]
  /** Key into `useNavBadgeCounts`; renders a count pill when > 0. */
  badgeKey?: string
}

export const navItems: NavItem[] = [
  { title: 'Home', to: '/', icon: Home, end: true },
  { title: 'Profile', to: '/profile', icon: User, end: true },
]
