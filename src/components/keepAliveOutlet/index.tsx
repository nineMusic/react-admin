import React, { useEffect, useMemo } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useTabsStore } from '~/stores/tabsStore'
import { useKeepAliveStore } from '~/stores/tabsStore/keepAliveStore'


/**
* Cache route elements when their keys are in `includeKeys`.
* Keeps DOM mounted (display:none when inactive) to preserve all internal states
* like scroll position, uncontrolled inputs, virtual list positions, etc.
*/
export default function KeepAliveOutlet({ includeKeys }: { includeKeys: string[] }) {
    const { pathname, search } = useLocation()
    const key = useMemo(() => pathname + search, [pathname, search])
    const activeKey = useTabsStore(s => s.activeKey)
    const { maps, mount } = useKeepAliveStore()


    // Mount current route element into cache on first visit
    useEffect(() => {
        if (!includeKeys.includes(key)) return
        if (!maps[key]) {
            // We capture the current <Outlet/> result and store it
            mount(key, <Outlet />)
        }
    }, [key, includeKeys, maps, mount])


    // If key is not in include, just render a live <Outlet/>
    if (!includeKeys.includes(key)) return <Outlet />


    // Render all cached nodes, toggle visibility by activeKey
    return (
        <div className="relative w-full h-full">
            {Object.entries(maps).map(([k, node]) => (
                <div
                    key={k}
                    style={{ display: k === activeKey ? 'block' : 'none' }}
                    className="w-full h-full"
                >
                    {node}
                </div>
            ))}
        </div>
    )
}