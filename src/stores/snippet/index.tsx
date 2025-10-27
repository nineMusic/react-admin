import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type Pos = { x: number; y: number }

type SnippetStore = {
    pos: Pos
    setPos: (pos: Pos) => void
}

export const useSnippetStore = create<SnippetStore>()(
    persist(
        (set) => ({
            pos: { x: window.innerWidth - 46, y: 200 },
            setPos: (pos) => set({ pos }),
        }),
        {
            name: 'floating_snippets_pos_v1', // localStorage key
        }
    )
)
