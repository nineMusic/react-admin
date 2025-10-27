import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useTabsStore } from '~/stores/tabsStore'

type Extra = Partial<{
    closable: boolean
    pinned: boolean
}>


/**
 * getTitle(path) -> string
 * getExtra?(path) -> { closable?: boolean; pinned?: boolean }
 * shouldAdd?(path) -> boolean  // 返回 false 则不加入标签（也就不缓存）
 */

export function useBootTabs(
    getTitle: (path: string) => string,
    getExtra?: (path: string) => Extra,
    shouldAdd?: (path: string) => boolean
) {
    const { pathname, search } = useLocation()
    const key = pathname + search
    const add = useTabsStore(s => s.add)

    useEffect(() => {
        if (shouldAdd && !shouldAdd(pathname)) return
        const title = getTitle(pathname) || document.title || pathname
        const extra = getExtra?.(pathname) ?? {}
        const closable = extra.closable ?? (pathname !== '/')
        add({ key, path: pathname, title, closable, pinned: extra.pinned })
    }, [pathname, search])
}