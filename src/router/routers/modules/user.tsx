import { Spin, type MenuProps } from 'antd'
import { lazy, Suspense } from 'react'
import { Iconify } from '~/components/icon'
import type { AppRouteObject } from '#/router'
import { Navigate, Outlet } from 'react-router-dom'

const UserInfo = lazy(() => import('~/pages/user/user'))

const user: AppRouteObject = {
    path: 'user',
    order: 3,
    meta: { label: '用户数据', icon: <Iconify icon="ri:account-circle-fill" />, key: '/user' },
    element: (
        <Suspense fallback={<Spin />}>
            <Outlet />
        </Suspense>
    ),
    children: [
        { index: true, element: <Navigate to="userInfo" replace /> },
        { path: 'userInfo', element: <UserInfo />, meta: { label: '用户信息', key: '/user/userInfo' } },
    ],
}

export default user

