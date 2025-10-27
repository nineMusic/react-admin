// src/layouts/components/MenuCountersSyncer.tsx
import { useSyncMenuCounters } from '~/stores/menu/menuCounters'
import { useIsLoggedIn } from '~/stores/auth/auth'

export default function MenuCountersSyncer() {
    const authed = useIsLoggedIn()
    useSyncMenuCounters({
        enabled: authed,
        refetchInterval: 10000,
        staleTime: 60_000,
    })
    return null
}
