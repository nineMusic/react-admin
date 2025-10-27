import { Spin, type MenuProps } from 'antd'
import { lazy, Suspense } from 'react'
import { Iconify } from '~/components/icon'
import type { AppRouteObject } from '#/router'
import { Navigate, Outlet } from 'react-router-dom'

const ComperReport = lazy(() => import('~/pages/report/compre-report'))

const base: AppRouteObject = {
    path: 'report',
    order: 5,
    meta: { label: '报表管理', icon: <Iconify icon="ri:bar-chart-2-fill" />, key: '/report' },
    element: (
        <Suspense fallback={<Spin />}>
            <Outlet />
        </Suspense>
    ),
    children: [
        { index: true, element: <Navigate to="compreReport" replace /> },
        { path: 'compreReport', element: <ComperReport />, meta: { label: '综合报表', key: '/report/compreReport' } },
    ],
}

export default base

