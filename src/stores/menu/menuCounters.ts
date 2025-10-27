// stores/menuCounters.ts
import { useMutation, useQuery } from '@tanstack/react-query'
import { create } from 'zustand'

import type { CountersMap } from './utils'
import { rollupCounts, getAncestors, normalizeRouteKey, getAncestorsInclSelf, shallowEqualCounters } from './utils'

interface MenuCounterState {
  counters: CountersMap
  actions: {
    setMany: (map: CountersMap) => void
    setOne: (key: string, value: number) => void
    inc: (key: string, delta?: number) => void
    reset: () => void
  }
}

/** 1) 工厂函数：真正创建 store 的地方 */
function initMenuCountersStore() {
  return create<MenuCounterState>((set, get) => ({
    counters: {},
    actions: {
    /** 替换整个 counters；一致则不触发更新 */
    setMany: (next) => set((state) => {
    const prev = state.counters
    if (shallowEqualCounters(prev, next)) return state // 不变就不触发
    return { counters: next }
  }),
  setOne: (key, value) => set((state) => {
    if ((state.counters[key] ?? 0) === value) return state
    return { counters: { ...state.counters, [key]: value } }
  }),
  inc: (key, delta = 1) => set((state) => {
    if (delta === 0) return state
    const cur = state.counters[key] ?? 0
    return { counters: { ...state.counters, [key]: cur + delta } }
  }),
    reset: () => set({ counters: {} }),
  }
  }))
}

/** 2) 全局单例：把唯一实例挂到 globalThis，避免多实例 */
declare global {
  // eslint-disable-next-line no-var
  var __MENU_COUNTERS__: ReturnType<typeof initMenuCountersStore> | undefined
}
const _singleton =
  globalThis.__MENU_COUNTERS__ ?? (globalThis.__MENU_COUNTERS__ = initMenuCountersStore())

/** 3) 原有导出保持不变（但都基于同一个单例） */
export const useMenuCounters = _singleton
export const useMenuCounterActions = () => useMenuCounters((state) => state.actions)
export const useMenuCountersMap = () => useMenuCounters((state) => state.counters)
export const useMenuCounter = (key: string) => useMenuCounters((s) => s.counters[key] ?? 0)

/* ================== 下面你的同步/接口逻辑原样保留 ================== */

// 假接口示例
async function fetchMenuCounters(): Promise<CountersMap> {
  return {
    '/orders/domestic-flights/ticket': 25,
    '/orders/trains/bookings': 7,
  }
}
async function fetchModuleCounters(moduleRoot: string): Promise<CountersMap> {
  return { '/orders/flights/bookings': 23 }
}

// 模拟服务端“最终值”（注意：不要读已乐观+1后的 store 值）
type PatchArgs = { key: string; delta: number; prev: number }
async function patchCounterFinal({ prev, delta }: PatchArgs): Promise<number> {
  return prev + delta
}

type SyncOptions = {
  moduleRoot?: string
  refetchInterval?: number | false
  enabled?: boolean
  staleTime?: number
}

export function useSyncMenuCounters(opts: SyncOptions = {}) {
  const { setMany, setOne, inc } = useMenuCounterActions()
  const { moduleRoot, refetchInterval = 60_000, enabled = true, staleTime = 30_000 } = opts

  const query = useQuery<CountersMap>({
    queryKey: ['menu-counters', moduleRoot ?? 'ALL'],
    queryFn: async () => {
      const data = moduleRoot ? await fetchModuleCounters(moduleRoot) : await fetchMenuCounters()
      const leafNormalized: CountersMap = {}
      for (const [k, v] of Object.entries(data)) {
        leafNormalized[normalizeRouteKey(k)] = v ?? 0
      }
      console.log('🚀 [menuCounters] fetched:', data)
      const rolled = rollupCounts(leafNormalized)
      setMany(rolled)
      return rolled
    },
    enabled,
    refetchInterval,
    refetchOnWindowFocus: true,
    staleTime,
  })

  const mutation = useMutation({
    mutationFn: (args: PatchArgs) => patchCounterFinal(args),
  })

  function bump(rawKey: string, delta = 1) {
    const key = normalizeRouteKey(rawKey)
    const prevLeaf = useMenuCounters.getState().counters[key] ?? 0

    // 乐观：叶子+祖先
    for (const p of getAncestorsInclSelf(key)) inc(p, delta)

    mutation.mutate(
      { key, delta, prev: prevLeaf },
      {
        onSuccess: (serverLeafCount) => {
          if (!Number.isFinite(serverLeafCount)) return
          const extra = serverLeafCount - (prevLeaf + delta) // 正常=0
          setOne(key, serverLeafCount)
          for (const anc of getAncestors(key)) inc(anc, extra)
        },
        onError: () => {
          for (const p of getAncestorsInclSelf(key)) inc(p, -delta)
        },
      }
    )
  }

  return {
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    error: query.error,
    refresh: () => query.refetch(),
    bump,
  }
}
