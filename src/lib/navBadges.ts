/**
 * Sidebar badge counts, keyed by the `badgeKey` on each nav item in
 * DashboardLayout. No tenant-side countable resources exist yet (orders,
 * messages, etc. have no endpoints) — when they do, add a `useQuery` here
 * and merge its count into the returned map.
 */
export function useNavBadgeCounts(): Record<string, number> {
  return {}
}
