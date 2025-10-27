import { Spin, type MenuProps } from 'antd'
import { lazy, Suspense } from 'react'
import { Iconify } from '~/components/icon'
import type { AppRouteObject } from '#/router'
import { Navigate, Outlet } from 'react-router-dom'

const Data = lazy(() => import('~/pages/base/date'))
const Tools = lazy(() => import('~/pages/base/tools'))
const Calendar = lazy(() => import('~/pages/base/calendar'))

const base: AppRouteObject = {
    path: 'base',
    order: 2,
    meta: { label: '基础数据', icon: <Iconify icon="ri:database-2-fill" />, key: '/base' },
    element: (
        <Suspense fallback={<Spin />}>
            <Outlet />
        </Suspense>
    ),
    children: [
        { index: true, element: <Navigate to="data" replace /> },
        { path: 'data', element: <Data />, meta: { label: '数据信息', key: '/base/data' } },
    ],
}

export default base

