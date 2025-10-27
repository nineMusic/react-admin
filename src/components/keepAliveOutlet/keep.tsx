import React, { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { KeepAlive, useAliveController } from 'react-activation'
import { useTabsStore } from '~/stores/tabsStore'

export default function KeepAliveOutletRA() {
    const { pathname, search } = useLocation()
    const key = pathname + search
    const includeKeys = useTabsStore(s => s.list.map(t => t.key))

    const shouldKeep = includeKeys.includes(key)

    console.log('[KA]', { key, includeKeys, shouldKeep })

    // 在标签里的：缓存（隐藏不卸载）；不在标签里的：正常渲染（会卸载）
    // return shouldKeep ? (
    //     <KeepAlive name={key}>
    //         <Outlet />
    //     </KeepAlive>
    // ) : (
    //     <Outlet />
    // )
    return (
        <KeepAlive name={key}>
            <Outlet />
        </KeepAlive>
    )
}

export function KAInspector() {
    const { getCachingNodes } = useAliveController()
    const { pathname, search } = useLocation()
    useEffect(() => {
        const names = getCachingNodes().map(n => n.name)
        console.log('[KA Inspector] at', pathname + search, 'cached =', names)
    }, [pathname, search, getCachingNodes])
    return null
}