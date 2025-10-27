import create from 'zustand'


export interface KeepAliveEntry {
    key: string // same as tab key
    node: React.ReactNode
}


interface KAState {
    maps: Record<string, React.ReactNode>
    mount: (key: string, node: React.ReactNode) => void
    unmount: (key: string) => void
    has: (key: string) => boolean
}


export const useKeepAliveStore = create<KAState>((set, get) => ({
    maps: {},
    mount: (key, node) => set(state => ({ maps: { ...state.maps, [key]: node } })),
    unmount: (key) => set(state => { const { [key]: _, ...rest } = state.maps; return { maps: rest } }),
    has: (key) => !!get().maps[key],
}))

