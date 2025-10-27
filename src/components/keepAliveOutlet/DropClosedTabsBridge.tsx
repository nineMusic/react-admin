// 放在 Shell 布局里（顶层，只挂一次）
import React from 'react'
import { useAliveController } from 'react-activation'
import { useTabsStore } from '~/stores/tabsStore'

export function UseDropClosedTabsBridge() {
    const { drop } = useAliveController()
    const keys = useTabsStore(s => s.list.map(t => t.key))

    const prev = React.useRef<string[]>(keys)
    React.useEffect(() => {
        const removed = prev.current.filter(k => !keys.includes(k))
        removed.forEach(k => drop(k)) // 关闭即丢缓存
        prev.current = keys
    }, [keys, drop])

    return null
}
