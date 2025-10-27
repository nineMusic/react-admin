import create from 'zustand'
import { persist } from 'zustand/middleware'


export interface TabItem {
    key: string // unique, e.g. pathname+search
    path: string // pathname
    title: string // label for the tab/button
    pinned?: boolean
    closable?: boolean
}


interface TabsState {
      max: number  
    activeKey: string
    list: TabItem[]
      setMax: (n: number) => void    // ★ 运行时可改
    add: (tab: TabItem) => void
    remove: (key: string) => void
    removeOthers: (key: string) => void
    removeAll: () => void
    setActive: (key: string) => void
}

const initial: Pick<TabsState, 'max' | 'activeKey' | 'list'> = {
  max: 8,                        // ★ 默认最多 8 个
  activeKey: '',
  list: [],
}

function evictIfNeeded(list: TabItem[], newTab: TabItem, max: number, activeKey: string) {
  // 已存在直接覆盖属性并激活
  const existIdx = list.findIndex(t => t.key === newTab.key)
  if (existIdx >= 0) {
    const next = list.slice()
    next[existIdx] = { ...next[existIdx], ...newTab }
    return { list: next, activeKey: newTab.key }
  }
  // 未满，直接加
  if (list.length < max) {
    return { list: [...list, newTab], activeKey: newTab.key }
  }
  // 已满：淘汰最早的非 pinned；若全 pinned 则拒绝新增
  const victimIdx = list.findIndex(t => !t.pinned)
  if (victimIdx === -1) {
    // 这里可提示用户：已达上限
    // message.warning(`最多打开 ${max} 个标签`)
    return { list, activeKey }
  }
  const next = list.slice()
  next.splice(victimIdx, 1)
  next.push(newTab)
  return { list: next, activeKey: newTab.key }
}

export const useTabsStore = create<TabsState>()(
  persist(
    (set, get) => ({
      ...initial,
      setMax: (n) => set({ max: Math.max(1, n | 0) }),
      add: (tab) => set((state) => {
        const { list, activeKey } = evictIfNeeded(state.list, tab, state.max, state.activeKey)
        return { list, activeKey }
      }),
      remove: (key) => set((state) => {
        const idx = state.list.findIndex(t => t.key === key)
        if (idx === -1) return {}
        const list = state.list.filter(t => t.key !== key)
        let activeKey = state.activeKey
        if (key === state.activeKey) {
          const next = list[idx] || list[idx - 1]
          activeKey = next?.key ?? ''
        }
        return { list, activeKey }
      }),
      removeOthers: (key) =>
        set((state) => ({ list: state.list.filter(t => t.key === key || t.pinned), activeKey: key })),
      removeAll: () => set({ list: [], activeKey: '' }),
      setActive: (activeKey) => set({ activeKey }),
      reset: () => set({ ...initial }),                 // ★ 清空为初始值
    }),
    {
      name: 'admin-tabs',
      // 可选：迁移或压缩旧数据，避免旧版本里超出上限
      version: 1,
      migrate: (state: any, version) => {
        if (version < 1 && state?.list) {
          return {
            ...state,
            list: state.list.slice(-8),                 // 保留最后 8 个
            activeKey: state.activeKey ?? '',
          }
        }
        return state
      },
    }
  )
)