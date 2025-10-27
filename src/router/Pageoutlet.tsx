// src/router/PageOutlet.tsx
import { Outlet } from 'react-router-dom'
import { Suspense } from 'react'
import { Spin } from 'antd'

export default function PageOutlet() {
    return (
        <Suspense fallback={<Spin />}>
            <Outlet />
        </Suspense>
    )
}
